export function normalizeOllamaHost(value: string): string {
  const host = value.trim();
  // URL が補完してしまう空のホストや、接続先以外の情報を含む指定は受け付けない。
  if (!/^https?:\/\/[^/]/i.test(host) || /[\s\\@?#]/.test(host)) {
    throw new Error('Invalid Ollama host URL');
  }
  try {
    return new URL(host).href.replace(/\/+$/, '');
  } catch {
    throw new Error('Invalid Ollama host URL');
  }
}

export function parseModelWithHost(value: string): { model: string; host?: string } {
  const separator = value.indexOf('@');
  const model = (separator < 0 ? value : value.slice(0, separator)).trim();
  if (!model) throw new Error('Missing Ollama model name');
  if (separator < 0) return { model };
  return { model, host: normalizeOllamaHost(value.slice(separator + 1)) };
}
