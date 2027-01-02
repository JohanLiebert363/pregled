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

/** Neki besplatni modeli na početak odgovora stave i svoje razmišljanje, između <think> i </think>. Korisnik to ne vidi. */
export async function* unthought<T extends { text?: string }>(list: AsyncIterable<T>): AsyncGenerator<T> {
  const OPEN = '<think>', END = '</think>';
  let held = '', state: 'start' | 'inside' | 'trim' | 'text' = 'start';
  for await (const p of list) {
    if (state === 'text' || !p.text) { yield p; continue; }
    held += p.text;
    if (state === 'start') {
      const head = held.trimStart();
      if (head.startsWith(OPEN)) state = 'inside';
      else if (!OPEN.startsWith(head)) state = 'text';
    }
    if (state === 'inside') {
      const n = held.indexOf(END);
      if (n >= 0) { held = held.slice(n + END.length); state = 'trim'; }
    }
    if (state === 'trim') { held = held.trimStart(); if (held) state = 'text'; }
    yield { ...p, text: state === 'text' ? held : '' };
  }
  // Ceo odgovor je bio kraći od oznake, na primer samo „<”.
  if (state === 'start' && held) yield { text: held } as T;
}
