/** Čita tok „data: {...}” i daje svaki deo kao objekat. Tako šalju i Gemini, Mistral i OpenRouter. */
// deno-lint-ignore no-explicit-any
export async function* sse(body: ReadableStream<Uint8Array>): AsyncGenerator<any> {
  const reader = body.getReader(), dec = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    buffer += done ? `${dec.decode()}\n` : dec.decode(value, { stream: true });
    for (let n = buffer.indexOf('\n'); n >= 0; n = buffer.indexOf('\n')) {
      const line = buffer.slice(0, n).trim(); buffer = buffer.slice(n + 1);
      if (line.startsWith('data:') && line.slice(5).trim() !== '[DONE]') yield JSON.parse(line.slice(5));
    }
    if (done) return;
  }
}
