package rs.mrrobot.telefon

import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClient.BillingResponseCode
import com.android.billingclient.api.BillingClient.ProductType
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingFlowParams.ProductDetailsParams.SubscriptionProductReplacementParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.coroutines.resume
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withTimeoutOrNull

/** Pretplate preko Google Play-a. Ovde se samo kupuje i čita šta je kupljeno, a plan dodeljuje server kad kupovinu proveri kod Google-a. */
class PlacanjeModule : Module() {
  private var client: BillingClient? = null
  private val gate = Mutex()
  private var waiting: Promise? = null
  private val known = HashMap<String, ProductDetails>()

  private fun bad(what: String, code: Int?) = CodedException("ERR_PLACANJE", "$what ${code ?: "bez odgovora"}", null)

  private fun read(p: Purchase): Map<String, Any> = mapOf("token" to p.purchaseToken, "products" to p.products, "paid" to (p.purchaseState == Purchase.PurchaseState.PURCHASED))

  // Google javi ishod i kad ga niko ne čeka: zakasnela uplata, kod za popust ili kupovina iz same prodavnice.
  private val updated = PurchasesUpdatedListener { result, list ->
    val out = mapOf("code" to result.responseCode, "purchases" to list.orEmpty().map { read(it) })
    val promise = waiting
    waiting = null
    if (promise != null) promise.resolve(out) else sendEvent("onPurchase", out)
  }

  private suspend fun ready(): BillingClient = gate.withLock {
    client?.let { if (it.isReady) return@withLock it else it.endConnection() }
    val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
    val fresh = BillingClient.newBuilder(context.applicationContext)
      .setListener(updated)
      .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().enablePrepaidPlans().build())
      .enableAutoServiceReconnection()
      .build()
    client = fresh
    val code = withTimeoutOrNull(10_000) {
      suspendCancellableCoroutine<Int> { next ->
        fresh.startConnection(object : BillingClientStateListener {
          override fun onBillingSetupFinished(result: BillingResult) { if (next.isActive) next.resume(result.responseCode) }
          override fun onBillingServiceDisconnected() {}
        })
      }
    }
    if (code != BillingResponseCode.OK) {
      fresh.endConnection()
      client = null
      throw bad("Google Play", code)
    }
    fresh
  }

  override fun definition() = ModuleDefinition {
    Name("Placanje")
    Events("onPurchase")

    // Cene stižu od Google-a, u valuti kupca. Prazno dok pretplate nisu napravljene u Play Console ili aplikacija nije iz prodavnice.
    AsyncFunction("offers") Coroutine { ids: List<String> ->
      val c = ready()
      val params = QueryProductDetailsParams.newBuilder()
        .setProductList(ids.map { QueryProductDetailsParams.Product.newBuilder().setProductId(it).setProductType(ProductType.SUBS).build() })
        .build()
      val (code, found) = suspendCancellableCoroutine<Pair<Int, List<ProductDetails>>> { next ->
        c.queryProductDetailsAsync(params) { result, all -> if (next.isActive) next.resume(result.responseCode to all.productDetailsList) }
      }
      if (code != BillingResponseCode.OK) throw bad("Cene", code)
      synchronized(known) { found.forEach { known[it.productId] = it } }
      found.flatMap { d ->
        d.subscriptionOfferDetails.orEmpty().map { o ->
          mapOf(
            "product" to d.productId,
            "promo" to (o.offerId != null),
            "offer" to o.offerToken,
            "tags" to o.offerTags,
            "phases" to o.pricingPhases.pricingPhaseList.map { mapOf("price" to it.formattedPrice, "micros" to it.priceAmountMicros.toDouble(), "period" to it.billingPeriod, "times" to it.billingCycleCount) },
          )
        }
      }
    }

    AsyncFunction("owned") Coroutine { ->
      val c = ready()
      val (code, list) = suspendCancellableCoroutine<Pair<Int, List<Purchase>>> { next ->
        c.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.SUBS).build()) { result, all -> if (next.isActive) next.resume(result.responseCode to all) }
      }
      if (code != BillingResponseCode.OK) throw bad("Kupovine", code)
      list.map { read(it) }
    }

    AsyncFunction("buy") { product: String, offer: String, account: String, oldProduct: String?, oldToken: String?, promise: Promise ->
      val activity = appContext.currentActivity
      val c = client
      val details = synchronized(known) { known[product] }
      if (activity == null || c == null || details == null) {
        promise.reject(bad("Kupovina nije spremna", null))
        return@AsyncFunction
      }
      val item = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(details).setOfferToken(offer)
      val flow = BillingFlowParams.newBuilder().setObfuscatedAccountId(account)
      if (oldProduct != null && oldToken != null) {
        // Novi plan važi odmah, a Google preračuna ono što je već plaćeno u dane novog plana.
        item.setSubscriptionProductReplacementParams(
          SubscriptionProductReplacementParams.newBuilder().setOldProductId(oldProduct).setReplacementMode(SubscriptionProductReplacementParams.ReplacementMode.WITH_TIME_PRORATION).build()
        )
        flow.setSubscriptionUpdateParams(BillingFlowParams.SubscriptionUpdateParams.newBuilder().setOldPurchaseToken(oldToken).build())
      }
      waiting?.resolve(mapOf("code" to BillingResponseCode.USER_CANCELED, "purchases" to emptyList<Any>()))
      waiting = promise
      val result = c.launchBillingFlow(activity, flow.setProductDetailsParamsList(listOf(item.build())).build())
      if (result.responseCode != BillingResponseCode.OK && waiting === promise) {
        waiting = null
        promise.resolve(mapOf("code" to result.responseCode, "purchases" to emptyList<Any>()))
      }
    }.runOnQueue(Queues.MAIN)

    OnDestroy {
      client?.endConnection()
      client = null
    }
  }
}
