const ALLOWED_ORIGINS = new Set([
  "https://avaldiviezoch.github.io",
  "https://migrandiapp.com",
  "https://www.migrandiapp.com"
]);

const MAX_HTML_BYTES = 1500000;
const MAX_URL_LENGTH = 2048;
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
    value.length > MAX_URL_LENGTH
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

    for (const key of [...u.searchParams.keys()]) {
      if (
        /^(utm_|gclid$|gbraid$|wbraid$|fbclid$|gad_source$|gad_campaignid$)/i.test(key)
      ) {
        u.searchParams.delete(key);
      }
    }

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
      !/\btype\s*=\s*['"]?application\/ld\+json\b/i.test(m[1])
    ) {
      continue;
    }

    try {
      const data = JSON.parse(m[2].trim());
      const seen = new Set();

      const walk = (node, depth = 0) => {
        if (
          depth > 9 ||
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

        for (const key of [
          "@graph",
          "mainEntity",
          "itemListElement",
          "hasVariant",
          "isVariantOf"
        ]) {
          if (node[key]) {
            walk(node[key], depth + 1);
          }
        }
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

  const product = products.find(
    p => p.name && (p.offers || p.image)
  ) || products[0] || {};

  const offer = offerOf(product);

  const price = normalizePrice(
    offer.price ??
    offer.lowPrice ??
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

  for (
    let redirects = 0;
    redirects <= MAX_REDIRECTS;
    redirects++
  ) {
    const response = await fetch(target.href, {
      method: "GET",
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),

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

    if (
      Number(
        response.headers.get("content-length") || 0
      ) > MAX_HTML_BYTES
    ) {
      throw new Error("html-too-large");
    }

    if (!response.body) {
      throw new Error("empty-response");
    }

    const reader = response.body.getReader();
    const chunks = [];

    let length = 0;

    try {
      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        length += value.byteLength;

        if (length > MAX_HTML_BYTES) {
          await reader.cancel();
          throw new Error("html-too-large");
        }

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
      finalUrl: target.href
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
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Vary": "Origin"
        }
      });
    }

    // Validación del método HTTP
    if (request.method !== "GET") {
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
        service: "Migrandia Wishlist Metadata DEV",
        universal: true,
        version: 2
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
    const target = isPublicTarget(
      u.searchParams.get("url")
    );

    if (!target) {
      return reply({
        ok: false,
        error: "invalid-or-private-target"
      }, 400, origin);
    }

    // Rate Limiter opcional
    if (env?.API_RATE_LIMIT?.limit) {
      const ip = request.headers.get(
        "CF-Connecting-IP"
      ) || "unknown";

      const result = await env.API_RATE_LIMIT.limit({
        key: `metadata:${ip}`
      });

      if (!result.success) {
        return reply({
          ok: false,
          error: "rate-limited"
        }, 429, origin);
      }
    }

    // Extracción de información del producto
    try {
      const { html, finalUrl } = await downloadHtml(target);

      const product = readProduct(html, finalUrl);

      return reply({
        ok: true,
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