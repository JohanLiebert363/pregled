@echo off
rem Pravi privatni kljuc za potpis aplikacije Pregled i pomaze da ga dodas na GitHub.
rem Creates the private signing key for Pregled and helps you add it to GitHub.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t = Get-Content -Raw -LiteralPath '%~f0'; Invoke-Expression $t.Substring($t.LastIndexOf('#POWERSHELL') + 11)"
pause
exit /b
#POWERSHELL
$ErrorActionPreference = 'Stop'
$dir = Join-Path $env:USERPROFILE 'Pregled-kljuc'
$pfx = Join-Path $dir 'pregled.pfx'
$txt = Join-Path $dir 'lozinka.txt'
$url = 'https://github.com/JohanLiebert363/pregled/settings/secrets/actions/new'
if (-not (Test-Path $pfx)) {
  New-Item -ItemType Directory -Force $dir | Out-Null
  $bytes = New-Object byte[] 24
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes)
  $password = -join ($bytes | ForEach-Object { $_.ToString('x2') })
  $cert = New-SelfSignedCertificate -Type Custom -Subject 'CN=Pregled' -FriendlyName 'pregled' -KeyAlgorithm RSA -KeyLength 4096 -HashAlgorithm SHA256 -KeyExportPolicy Exportable -KeyUsage DigitalSignature -NotAfter (Get-Date).AddYears(30) -CertStoreLocation 'Cert:\CurrentUser\My'
  Set-Content -LiteralPath $txt -Value $password -Encoding ASCII -NoNewline
  Export-PfxCertificate -Cert $cert -FilePath $pfx -Password (ConvertTo-SecureString $password -AsPlainText -Force) | Out-Null
  Remove-Item -LiteralPath ('Cert:\CurrentUser\My\' + $cert.Thumbprint) -DeleteKey
  Write-Host "The key was created in $dir"
} else { Write-Host "Using the key that is already in $dir" }
$password = (Get-Content -Raw -LiteralPath $txt).Trim()
Write-Host ''
Write-Host '1. A GitHub page opens. Name: KEYSTORE_B64   Secret: press Ctrl+V. Then click Add secret.'
Set-Clipboard ([Convert]::ToBase64String([IO.File]::ReadAllBytes($pfx)))
Start-Process $url
Read-Host 'Press Enter when that is done'
Write-Host '2. The page opens again. Name: KEYSTORE_PASSWORD   Secret: press Ctrl+V. Then click Add secret.'
Set-Clipboard $password
Start-Process $url
Read-Host 'Press Enter when that is done'
Set-Clipboard ' '
Write-Host ''
Write-Host "Done. Back up the folder $dir somewhere safe, such as a USB stick, and never send it to anyone."
Write-Host 'Without it you cannot update the app, only uninstall it and install it again.'
