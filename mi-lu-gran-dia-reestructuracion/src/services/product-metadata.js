const ENDPOINT = 'https://migrandia-product-metadata-v3-test.avaldiviezoch.workers.dev/api/product';

export function classifyProduct(product = {}) {
  const fields = [];
  if (typeof product.name === 'string' && product.name.trim()) fields.push('name');
  try {
    if (['https:', 'http:'].includes(new URL(product.image).protocol)) fields.push('image');
  } catch {}
  const price = product.price;
  if (price !== null && price !== undefined && String(price).trim() && Number.isFinite(Number(price)) && Number(price) >= 0) fields.push('price');
  if (/^[A-Z]{3}$/.test(String(product.currency || ''))) fields.push('currency');
  const useful = fields.some(field => field !== 'currency');
  return { classification: fields.length === 4 ? 'complete' : useful ? 'partial' : 'empty', fields };
}

// Only known advertising parameters: product, seller and variant parameters survive.
export function normalizeProductUrl(value) {
  const raw = String(value || '').trim();
  if (raw.length > 65536) throw new Error('url-too-long');
  const url = new URL(raw);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error('invalid-url');
  const kept = url.search.slice(1).split('&').filter(part => {
    const key = new URLSearchParams(part).keys().next().value || '';
    return !/^(utm_.+|gclid|fbclid|gbraid|wbraid|msclkid)$/i.test(key);
  });
  url.search = kept.join('&');
  return url.href;
}

// Shared transport for both editors. No persistence and no retries on a blocked shop.
export async function fetchProductMetadata(value, { signal, fetchImpl = fetch, timeoutMs = 15000, method = 'POST' } = {}) {
  const url = normalizeProductUrl(value);
  const controller = new AbortController();
  const abort = () => controller.abort(signal.reason);
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => controller.abort(new DOMException('Metadata timeout', 'TimeoutError')), timeoutMs);
  try {
    const endpoint = new URL(ENDPOINT);
    if (!['GET','POST'].includes(method)) throw Error('invalid-method');
    if (method === 'GET') endpoint.searchParams.set('url', url);
    const response = await fetchImpl(endpoint, { method, signal: controller.signal, headers: { Accept: 'application/json', ...(method === 'POST' ? {'Content-Type':'application/json'} : {}) }, ...(method === 'POST' ? {body:JSON.stringify({url})} : {}), cache: 'no-store' });
    const payload = await response.json();
    // A service may return useful fields along with a partial/failure status.
    if (payload.product && typeof payload.product === 'object' && !Array.isArray(payload.product)) {
      const quality = classifyProduct(payload.product);
      return { product: payload.product, ...quality, partial: quality.classification !== 'complete' || !response.ok || !payload.ok, status: response.status };
    }
    throw new Error(String(payload.error || `metadata-http-${response.status}`));
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
