export function listParams(params: URLSearchParams, changes: Record<string, string | null>) {
  const next = new URLSearchParams(params);
  for (const [name, value] of Object.entries(changes)) {
    if (value) next.set(name, value);
    else next.delete(name);
  }
  return next;
}

export function listPage(params: URLSearchParams, count: number, fallback = 1) {
  const raw = params.get('page');
  const requested = raw === null ? fallback : /^\d+$/.test(raw) ? Number(raw) : 1;
  return Math.max(1, Math.min(requested, count));
}
