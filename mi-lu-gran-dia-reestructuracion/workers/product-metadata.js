const ALLOWED_ORIGINS = new Set([
  "https://avaldiviezoch.github.io",
  "https://migrandiapp.com",
  "https://www.migrandiapp.com",
  "http://localhost:8788",
  "http://127.0.0.1:8788"
]);

// Large storefront pages can contain megabytes of scripts and catalog data.
const MAX_HTML_BYTES = 8 * 1024 * 1024;
const MAX_URL_LENGTH = 32768;
const MAX_REQUEST_BYTES = 65536;
const TIMEOUT_MS = 9000;
const MAX_REDIRECTS = 3;

function reply(payload, status = 200, origin = "") {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff"
  });

  if (ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return new Response(JSON.stringify(payload), {
    status,
    headers
  });
}

function isPublicTarget(value) {
  if (
    typeof value !== "string" ||
    value.length > MAX_REQUEST_BYTES
  ) return null;

  try {
    const u = new URL(value);

    if (
      !["https:", "http:"].includes(u.protocol) ||
      !u.hostname ||
      u.username ||
      u.password ||
      u.port
    ) return null;

    const h = u.hostname.toLowerCase().replace(/\.$/, "");

    if (
      h === "localhost" ||
      h.endsWith(".localhost") ||
      h.endsWith(".local") ||
      h.endsWith(".internal") ||
      h.endsWith(".test") ||
      h.endsWith(".invalid") ||
      h.endsWith(".example") ||
      h.endsWith(".home") ||
      h.endsWith(".lan") ||
      h.endsWith(".onion") ||
      h === "metadata.google.internal" ||
      h.includes(":") ||
      /^\[/.test(h) ||
      /^\d+(?:\.\d+){0,3}$/.test(h) ||
      /^0x[0-9a-f]+$/i.test(h) ||
      /(?:^|\.)\d+$/.test(h) ||
      !h.includes(".")
    ) return null;

    if (
      !/^[a-z0-9.-]+$/.test(h) ||
      h.startsWith("-") ||
      h.includes("..")
    ) return null;

    u.search = u.search.slice(1).split('&').filter(part => {
      const key = new URLSearchParams(part).keys().next().value || '';
      return !/^(utm_.+|gclid|gbraid|wbraid|fbclid|msclkid|gad_source|gad_campaignid)$/i.test(key);
    }).join('&');
    if (u.href.length > MAX_URL_LENGTH) return null;

    u.hash = "";

    return u;

  } catch {
    return null;
  }
}

function absoluteUrl(candidate, base) {
  if (
    typeof candidate !== "string" ||
    !candidate.trim()
  ) return "";

  try {
    const u = new URL(
      candidate.trim().replace(/&amp;/gi, "&"),
      base
    );

    return ["https:", "http:"].includes(u.protocol)
      ? u.href
      : "";

  } catch {
    return "";
  }
}

function decode(text) {
  return String(text || "")
    .replace(/&#(x[0-9a-f]+|\d+);?/gi, (_, n) => {
      const num = n[0].toLowerCase() === "x"
        ? parseInt(n.slice(1), 16)
        : parseInt(n, 10);

      return num > 0 && num <= 0x10ffff
        ? String.fromCodePoint(num)
        : "";
    })
    .replace(
      /&(?:amp|quot|apos|lt|gt|nbsp);/gi,
      value => ({
        "&amp;": "&",
        "&quot;": '"',
        "&apos;": "'",
        "&lt;": "<",
        "&gt;": ">",
        "&nbsp;": " "
      }[value.toLowerCase()] || value)
    );
}

function attributes(tag) {
  const result = {};

  for (const m of tag.matchAll(
    /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g
  )) {
    result[m[1].toLowerCase()] = decode(
      m[2] ?? m[3] ?? m[4]
    );
  }

  return result;
}

function extractMeta(html) {
  const result = {};

  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const a = attributes(m[0]);

    const key = (
      a.property ||
      a.name ||
      a.itemprop ||
      ""
    ).toLowerCase();

    if (key && a.content && !result[key]) {
      result[key] = a.content;
    }
  }

  return result;
}

function jsonLdProducts(html) {
  const products = [];

  for (const m of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi
  )) {
    if (
      !/\btype\s*=\s*['"]?application\/(?:ld\+)?json\b/i.test(m[1])
    ) {
      continue;
    }

    try {
      const data = JSON.parse(m[2].trim());
      const seen = new Set();
      let visited = 0;

      const walk = (node, depth = 0) => {
        if (
          ++visited > 20000 || depth > 20 ||
          !node ||
          typeof node !== "object" ||
          seen.has(node)
        ) return;

        seen.add(node);

        if (Array.isArray(node)) {
          node.forEach(x => walk(x, depth + 1));
          return;
        }

        const types = Array.isArray(node["@type"])
          ? node["@type"]
          : [node["@type"]];

        if (
          types.some(t =>
            String(t || "")
              .toLowerCase()
              .split("/")
              .pop() === "product"
          )
        ) {
          products.push(node);
        }

        for (const child of Object.values(node)) walk(child, depth + 1);
      };

      walk(data);

    } catch {
      // Continuar con otros bloques JSON-LD.
    }
  }

  return products;
}

function firstString(value) {
  if (Array.isArray(value)) {
    return firstString(value[0]);
  }

  if (value && typeof value === "object") {
    return firstString(
      value.url ||
      value.contentUrl ||
      value["@id"] ||
      value.name
    );
  }

  return typeof value === "string"
    ? value.trim()
    : "";
}

function offerOf(product) {
  const offers = product?.offers;

  if (!offers) return {};

  if (Array.isArray(offers)) {
    return offers.find(
      x => x?.price != null || x?.lowPrice != null
    ) || offers[0] || {};
  }

  return offers;
}

function normalizePrice(raw) {
  if (raw == null) return "";

  let value = String(raw)
    .replace(/[^\d.,]/g, "")
    .trim();

  if (!value) return "";

  const comma = value.lastIndexOf(",");
  const dot = value.lastIndexOf(".");

  if (comma !== -1 && dot !== -1) {
    value = comma > dot
      ? value.replace(/\./g, "").replace(",", ".")
      : value.replace(/,/g, "");

  } else if (comma !== -1) {
    value = /,\d{1,2}$/.test(value)
      ? value.replace(",", ".")
      : value.replace(/,/g, "");

  } else if (
    dot !== -1 &&
    /^\d{1,3}(\.\d{3})+$/.test(value)
  ) {
    value = value.replace(/\./g, "");
  }

  const number = Number(value);

  return (
    Number.isFinite(number) &&
    number > 0 &&
    number < 1e10
  ) ? number.toFixed(2) : "";
}

function readProduct(html, finalUrl) {
  const meta = extractMeta(html);
  const products = jsonLdProducts(html);

  const matches = products.filter(p => absoluteUrl(firstString(p.url || p['@id']), finalUrl) === finalUrl);
  const product = matches[0] || (products.length === 1 ? products[0] : {}) ;

  const offer = offerOf(product);

  const price = normalizePrice(
    offer.price ??
    // Aggregate lowPrice is a range, not the selected product price.

    offer.priceSpecification?.price ??
    meta["product:price:amount"] ??
    meta["og:price:amount"] ??
    meta["product:sale_price:amount"] ??
    meta["price"] ??
    meta["twitter:data1"]
  );

  const currency = String(
    offer.priceCurrency ||
    offer.priceSpecification?.priceCurrency ||
    meta["product:price:currency"] ||
    meta["og:price:currency"] ||
    meta["pricecurrency"] ||
    ""
  ).toUpperCase().slice(0, 8);

  const name = decode(
    firstString(product.name) ||
    meta["og:title"] ||
    meta["twitter:title"] ||
    html.match(
      /<title[^>]*>([\s\S]*?)<\/title>/i
    )?.[1] ||
    ""
  )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

  const image = absoluteUrl(
    firstString(product.image) ||
    meta["og:image:secure_url"] ||
    meta["og:image"] ||
    meta["twitter:image"] ||
    meta["twitter:image:src"] ||
    "",
    finalUrl
  );

  const description = decode(
    firstString(product.description) ||
    meta["og:description"] ||
    meta["description"] ||
    meta["twitter:description"] ||
    ""
  )
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 500);

  const hostname = new URL(finalUrl)
    .hostname
    .replace(/^www\./i, "");

  const shop = String(
    meta["og:site_name"] || hostname
  ).slice(0, 90);

  const availability = String(
    firstString(offer.availability)
  )
    .split("/")
    .pop()
    .slice(0, 40);

  return {
    name,
    image,
    price,
    currency,
    shop,
    description,

    brand: firstString(product.brand).slice(0,90),
    sku: String(product.sku || "").slice(0, 70),

    availability,

    source: products.length
      ? "json-ld + html-meta"
      : "html-meta",

    fieldsFound: {
      name: !!name,
      image: !!image,
      price: !!price,
      description: !!description
    }
  };
}

async function downloadHtml(start) {
  let target = start;
  const deadline = AbortSignal.timeout(TIMEOUT_MS);

  for (
    let redirects = 0;
    redirects <= MAX_REDIRECTS;
    redirects++
  ) {
    await assertPublicDns(target.hostname);
    const response = await fetch(target.href, {
      method: "GET",
      redirect: "manual",
      signal: deadline,

      headers: {
        "Accept":
          "text/html,application/xhtml+xml;q=0.9",

        "Accept-Language":
          "es-PE,es;q=0.9,en;q=0.8",

        "User-Agent":
          "MigrandiaWishlistPreview/1.0"
      }
    });

    if (
      [301, 302, 303, 307, 308].includes(response.status)
    ) {
      const location = response.headers.get("Location");

      if (!location) {
        throw new Error("redirect-missing");
      }

      const next = isPublicTarget(
        new URL(location, target).href
      );

      if (!next) {
        throw new Error("redirect-blocked");
      }

      await response.body?.cancel();
      target = next;
      continue;
    }

    if (!response.ok) {
      throw new Error(
        "store-http-" + response.status
      );
    }

    const type = response.headers.get(
      "content-type"
    ) || "";

    if (
      !/\btext\/html\b|\bapplication\/xhtml\+xml\b/i.test(type)
    ) {
      throw new Error("not-html");
    }

    // Content-Length may exceed our budget. Read a bounded prefix rather than
    // discarding useful metadata before inspecting the response.
    if (!response.body) {
      throw new Error("empty-response");
    }

    const reader = response.body.getReader();
    const chunks = [];

    let length = 0;
    let truncated = false;

    try {
      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        const remaining = MAX_HTML_BYTES - length;
        if (value.byteLength > remaining) {
          if (remaining > 0) chunks.push(value.slice(0, remaining));
          length += remaining;
          truncated = true;
          await reader.cancel();
          break;
        }

        length += value.byteLength;
        chunks.push(value);
      }

    } finally {
      reader.releaseLock();
    }

    const bytes = new Uint8Array(length);

    let offset = 0;

    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return {
      html: new TextDecoder().decode(bytes),
      finalUrl: target.href,
      truncated
    };
  }

  throw new Error("too-many-redirects");
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("origin") || "";
    const u = new URL(request.url);

    // CORS
    if (request.method === "OPTIONS") {
      if (!ALLOWED_ORIGINS.has(origin)) {
        return new Response(null, {
          status: 403
        });
      }

      return new Response(null, {
        status: 204,

        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Accept",
          "Vary": "Origin"
        }
      });
    }

    // Validación del método HTTP
    if (!["GET", "POST"].includes(request.method)) {
      return reply({
        ok: false,
        error: "method-not-allowed"
      }, 405, origin);
    }

    // Estado del servicio
    if (
      u.pathname === "/" ||
      u.pathname === "/health"
    ) {
      return reply({
        ok: true,
        service: "Migrandia Wishlist Metadata V3 TEST",
        universal: true,
        version: 3,
        revision: '3.1'
      }, 200, origin);
    }

    // Validación de la ruta
    if (u.pathname !== "/api/product") {
      return reply({
        ok: false,
        error: "not-found"
      }, 404, origin);
    }

    // Validación del dominio de origen
    if (!ALLOWED_ORIGINS.has(origin)) {
      return reply({
        ok: false,
        error: "origin-not-allowed"
      }, 403, origin);
    }

    // Validación de la URL del producto
    let input = u.searchParams.get("url");
    if (request.method === 'POST') {
      if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return reply({ok:false,error:'json-required'},415,origin);
      try { input = JSON.parse(await boundedText(request, MAX_REQUEST_BYTES, AbortSignal.timeout(3000))).url; }
      catch { return reply({ok:false,error:'invalid-or-large-json'},400,origin); }
    }
    const target = isPublicTarget(input);

    if (!target) {
      return reply({
        ok: false,
        error: "invalid-or-private-target"
      }, 400, origin);
    }

    if (!env?.API_RATE_LIMIT?.limit) return reply({ok:false,error:'rate-limit-binding-required'},503,origin);
    // Rate limiter required for isolated deployment.
    if (env?.API_RATE_LIMIT?.limit) {
      const ip = request.headers.get(
        "CF-Connecting-IP"
      ) || "unknown";

      let result;
      try { result = await env.API_RATE_LIMIT.limit({key: `metadata:${ip}`}); }
      catch { return reply({ok:false,error:'rate-limit-unavailable'},503,origin); }

      if (!result.success) {
        return reply({
          ok: false,
          error: "rate-limited"
        }, 429, origin);
      }
    }

    // Extracción de información del producto
    try {
      const { html, finalUrl, truncated } = await downloadHtml(target);

      if (/<title[^>]*>[^<]*(?:access denied|just a moment|captcha)/i.test(html) || /cf-chl-|id=["']challenge-form/i.test(html)) throw Error('store-restricted');
      const product = readProduct(html, finalUrl);
      // An incomplete document cannot establish that later product data agrees.
      // Keep only useful previews, never claim a complete extraction from a prefix.
      if (truncated) {
        if (!(product.name && product.image)) throw Error('html-too-large');
        // Do not expose a potentially ambiguous price from an unfinished page.
        product.price = '';
        product.currency = '';
        product.fieldsFound.price = false;
      }
      const fields = ['name','image','price','currency'].filter(key => Boolean(product[key]));
      const classification = !truncated && fields.length === 4 ? 'complete' : fields.some(key=>key!=='currency') ? 'partial' : 'failed';

      return reply({
        ok: classification !== "failed",
        classification,
        truncated,
        fields,
        url: finalUrl,
        product
      }, 200, origin);

    } catch (error) {
      return reply({
        ok: false,
        error: String(
          error?.message || "extraction-failed"
        )
      }, 502, origin);
    }
  }
};

async function boundedText(message, limit, signal) {
  if (!message.body) return '';
  const reader = message.body.getReader();
  const abort=()=>{void reader.cancel().catch(()=>{});};
  signal?.addEventListener('abort',abort,{once:true});
  const decoder = new TextDecoder(); let size = 0, text = '';
  try { while (true) {
    signal?.throwIfAborted();
    const {done,value}=await reader.read(); signal?.throwIfAborted(); if(done)break;
    size+=value.byteLength;
    if(size>limit){await reader.cancel();throw Error('payload-too-large');}
    text+=decoder.decode(value,{stream:true});
  } return text+decoder.decode(); } finally {signal?.removeEventListener('abort',abort);reader.releaseLock();}
}
function publicAddress(ip) {
  if(ip.includes(':')) return /^2[0-9a-f]{3}:/i.test(ip) && !/^2001:|^2002:|^3fff:/i.test(ip);
  const n=ip.split('.').map(Number); if(n.length!==4||n.some(x=>!Number.isInteger(x)||x<0||x>255))return false;
  const [a,b]=n;
  return !(a===0||a===10||a===127||a>=224||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&[0,168].includes(b)||a===100&&b>=64&&b<=127||a===198&&[18,19,51].includes(b)||a===203&&b===0);
}
async function assertPublicDns(host) {
  const answers=await Promise.all(['A','AAAA'].map(async type=>{
    const response=await fetch('https://cloudflare-dns.com/dns-query?name='+encodeURIComponent(host)+'&type='+type,{headers:{Accept:'application/dns-json'},signal:AbortSignal.timeout(2500)});
    if(!response.ok)throw Error('dns-unavailable');
    const result=await response.json();
    if(result.Status!==0)throw Error('dns-unavailable');
    return (result.Answer||[]).filter(a=>a.type===1||a.type===28).map(a=>a.data);
  }));
  const ips=answers.flat();
  if(!ips.length||ips.some(ip=>!publicAddress(ip)))throw Error('private-dns-target');
}
export { isPublicTarget, readProduct, normalizePrice, publicAddress };
