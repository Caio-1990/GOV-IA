/**
 * Log de erros em memória para exibir em Configurações.
 * Sanitiza mensagens para não expor tokens, senhas ou dados sensíveis.
 */

const MAX_ENTRIES = 50;
const SENSITIVE_PATTERNS = [
  /token["\s:=]+[^\s"']+/gi,
  /password["\s:=]+[^\s"']+/gi,
  /senha["\s:=]+[^\s"']+/gi,
  /bearer\s+[^\s"']+/gi,
  /api[_-]?key["\s:=]+[^\s"']+/gi,
  /secret["\s:=]+[^\s"']+/gi,
  /authorization["\s:=]+[^\s"']+/gi,
  /[\w-]+\.(supabase|netlify|vercel)\.co\/[^\s"']+/gi,
];

function sanitize(text: string): string {
  let out = text;
  for (const re of SENSITIVE_PATTERNS) {
    out = out.replace(re, '[REDACTED]');
  }
  return out;
}

export interface ErrorLogEntry {
  id: string;
  timestamp: string;
  message: string;
  detail?: string;
  type: 'error' | 'unhandledrejection';
}

const entries: ErrorLogEntry[] = [];
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

export function addError(params: {
  message: string;
  detail?: string;
  type?: 'error' | 'unhandledrejection';
}) {
  const type = params.type ?? 'error';
  const message = sanitize(params.message);
  const detail = params.detail != null ? sanitize(String(params.detail)) : undefined;
  entries.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    timestamp: new Date().toISOString(),
    message: message.slice(0, 500),
    detail: detail?.slice(0, 2000),
    type,
  });
  if (entries.length > MAX_ENTRIES) entries.length = MAX_ENTRIES;
  notify();
}

export function getEntries(): ErrorLogEntry[] {
  return [...entries];
}

export function clearEntries(): void {
  entries.length = 0;
  notify();
}

export function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}
