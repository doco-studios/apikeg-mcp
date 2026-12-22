// Generated. Changes made here are overwritten.
/** Finds and replaces secrets. The service uses this on what it receives, and the @apikeg/mcp package uses it before sending. */
import { HAR_REDACTED_FIELDS, normalizeFieldName } from "./redaction-fields.mjs";

const headerNames = HAR_REDACTED_FIELDS.headers.map((name) => name.toLowerCase());
export const API_KEY_HEADER_NAMES = new Set(headerNames.filter((name) => /api-?key|functions-key/.test(name)));
export const AUTH_TOKEN_HEADER_NAMES = new Set(
  headerNames.filter((name) => !API_KEY_HEADER_NAMES.has(name) && !name.endsWith("authorization")),
);

const SENSITIVE_QUERY_PARAMS = new Set(HAR_REDACTED_FIELDS.queryParams.map(normalizeFieldName));
const API_KEY_QUERY_PARAMS = new Set(
  ["api_key", "key", "client_secret", "x-goog-api-key", "app_key"].map(normalizeFieldName),
);
const SENSITIVE_JSON_KEYS = new Set(HAR_REDACTED_FIELDS.jsonKeys.map(normalizeFieldName));
/** `"key": "value"` or `"key": 123` in text that is not parseable JSON, such as a cut-off body. */
const LOOSE_JSON_PAIR_RE = /"([A-Za-z0-9_-]{2,40})"(\s*:\s*)("(?:[^"\\]|\\.)*"?|-?\d[\d.]*)/g;
const FORM_BODY_RE = /^[^\s=&{}<>"]+=[^\s&]*(?:&[^\s=&]+=[^\s&]*)*$/;
const MAX_JSON_REDACTION_DEPTH = 8;

export const JWT_EXACT_RE = /^eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}$/;
const JWT_GLOBAL_RE = /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{4,}\b/g;
const BEARER_GLOBAL_RE = /\bBearer\s+(?!\[REDACTED:)([A-Za-z0-9._~+/=-]{12,})/gi;
const STRIPE_KEY_RE = /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{12,}\b/g;
const GITHUB_TOKEN_RE = /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/g;
const OPENAI_ANTHROPIC_RE = /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}\b/g;
const AWS_KEY_RE = /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g;
/** The password in `postgres://user:password@host`. */
const URL_PASSWORD_RE = /\b([a-z][a-z0-9+.-]{1,20}:\/\/[^\s:@/"'<>]{0,200}:)(?!\[REDACTED:)([^\s@/"'<>]{1,500})@/gi;
const SLACK_TOKEN_RE = /\bxox[baprs]-[A-Za-z0-9-]{16,}\b/g;

export function markRedacted(tracker                  , type        )         {
  tracker.total += 1;
  tracker.byType[type] = (tracker.byType[type] ?? 0) + 1;
  return `[REDACTED:${type}]`;
}

export function redactInlineSecrets(
  input        ,
  tracker                   ,
)         {
  const activeTracker                   = tracker ?? {
    enabled: true,
    total: 0,
    byType: {},
  };
  if (!activeTracker.enabled || input.length === 0) {
    return input;
  }

  let out = input;

  out = out.replace(BEARER_GLOBAL_RE, (_full, token        ) => {
    if (JWT_EXACT_RE.test(token)) {
      return `Bearer ${markRedacted(activeTracker, "jwt")}`;
    }
    return `Bearer ${markRedacted(activeTracker, "bearer_token")}`;
  });

  out = out.replace(JWT_GLOBAL_RE, () => markRedacted(activeTracker, "jwt"));
  out = out.replace(STRIPE_KEY_RE, () => markRedacted(activeTracker, "stripe_key"));
  out = out.replace(GITHUB_TOKEN_RE, () => markRedacted(activeTracker, "github_token"));
  out = out.replace(OPENAI_ANTHROPIC_RE, () => markRedacted(activeTracker, "api_key"));
  out = out.replace(AWS_KEY_RE, () => markRedacted(activeTracker, "aws_key"));
  out = out.replace(SLACK_TOKEN_RE, () => markRedacted(activeTracker, "slack_token"));
  if (out.includes("://")) {
    out = out.replace(URL_PASSWORD_RE, (_full, before        ) => `${before}${markRedacted(activeTracker, "secret")}@`);
  }

  return out;
}

export function redactHeaderValue(
  headerName        ,
  headerValue        ,
  tracker                  ,
)                                                {
  const lower = headerName.trim().toLowerCase();
  if (!tracker.enabled) {
    const sensitive =
      lower === "authorization" ||
      lower === "proxy-authorization" ||
      lower === "cookie" ||
      lower === "set-cookie" ||
      API_KEY_HEADER_NAMES.has(lower) ||
      AUTH_TOKEN_HEADER_NAMES.has(lower);
    return { isAuthOrSensitive: sensitive, value: headerValue };
  }

  if (lower === "authorization" || lower === "proxy-authorization") {
    const trimmed = headerValue.trim();
    const bearerMatch = /^Bearer\s+(.+)$/i.exec(trimmed);
    if (bearerMatch) {
      const rawToken = (bearerMatch[1] ?? "").trim();
      const tag = JWT_EXACT_RE.test(rawToken)
        ? markRedacted(tracker, "jwt")
        : markRedacted(tracker, "bearer_token");
      return { isAuthOrSensitive: true, value: `Bearer ${tag}` };
    }
    if (/^Basic\s+/i.test(trimmed)) {
      return {
        isAuthOrSensitive: true,
        value: `Basic ${markRedacted(tracker, "basic_auth")}`,
      };
    }
    if (JWT_EXACT_RE.test(trimmed)) {
      return { isAuthOrSensitive: true, value: markRedacted(tracker, "jwt") };
    }
    return {
      isAuthOrSensitive: true,
      value: markRedacted(tracker, "authorization"),
    };
  }

  if (lower === "cookie") {
    const parts = headerValue
      .split(";")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) {
      return { isAuthOrSensitive: true, value: markRedacted(tracker, "cookie") };
    }
    const scrubbed = parts.map((part) => {
      const eqIdx = part.indexOf("=");
      if (eqIdx <= 0) {
        return markRedacted(tracker, "cookie");
      }
      const cookieName = part.slice(0, eqIdx).trim();
      const cookieVal = part.slice(eqIdx + 1).trim();
      const tag = JWT_EXACT_RE.test(cookieVal)
        ? markRedacted(tracker, "jwt")
        : markRedacted(tracker, "cookie");
      return `${cookieName}=${tag}`;
    });
    return { isAuthOrSensitive: true, value: scrubbed.join("; ") };
  }

  if (lower === "set-cookie") {
    const segments = headerValue.split(";").map((s) => s.trim()).filter(Boolean);
    const first = segments[0];
    if (!first) {
      return { isAuthOrSensitive: true, value: markRedacted(tracker, "set_cookie") };
    }
    const eqIdx = first.indexOf("=");
    const firstScrubbed =
      eqIdx > 0
        ? `${first.slice(0, eqIdx).trim()}=${
            JWT_EXACT_RE.test(first.slice(eqIdx + 1).trim())
              ? markRedacted(tracker, "jwt")
              : markRedacted(tracker, "set_cookie")
          }`
        : markRedacted(tracker, "set_cookie");
    const attrs = segments.slice(1);
    return {
      isAuthOrSensitive: true,
      value: attrs.length > 0 ? `${firstScrubbed}; ${attrs.join("; ")}` : firstScrubbed,
    };
  }

  if (API_KEY_HEADER_NAMES.has(lower)) {
    return { isAuthOrSensitive: true, value: markRedacted(tracker, "api_key") };
  }

  if (AUTH_TOKEN_HEADER_NAMES.has(lower)) {
    const trimmed = headerValue.trim();
    const tag = JWT_EXACT_RE.test(trimmed)
      ? markRedacted(tracker, "jwt")
      : markRedacted(tracker, "auth_token");
    return { isAuthOrSensitive: true, value: tag };
  }

  const inlineScrubbed = redactInlineSecrets(headerValue, tracker);
  return {
    isAuthOrSensitive: inlineScrubbed !== headerValue,
    value: inlineScrubbed,
  };
}

export function redactUrlAndExtractQueryKeys(
  urlObj     ,
  extraQueryParams                                  ,
  tracker                  ,
)                                               {
  const queryKeySet = new Set        ();
  const redactedPairs           = [];

  const pathSegments = urlObj.pathname.split("/").map((seg) => {
    if (!seg) return seg;
    let decoded = seg;
    try {
      decoded = decodeURIComponent(seg);
    } catch {
      // keep raw segment
    }
    if (tracker.enabled && JWT_EXACT_RE.test(decoded)) {
      return markRedacted(tracker, "jwt");
    }
    return seg;
  });

  const combinedParams                          = [];
  if (urlObj.search.length > 1) {
    for (const [k, v] of urlObj.searchParams.entries()) {
      combinedParams.push([k, v]);
    }
  } else if (extraQueryParams && extraQueryParams.length > 0) {
    for (const qp of extraQueryParams) {
      if (typeof qp.name === "string" && qp.name.length > 0) {
        combinedParams.push([qp.name, String(qp.value ?? "")]);
      }
    }
  }

  for (const [key, val] of combinedParams) {
    queryKeySet.add(key);
    const field = normalizeFieldName(key);

    if (!tracker.enabled) {
      redactedPairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(val)}`);
      continue;
    }

    if (JWT_EXACT_RE.test(val.trim())) {
      redactedPairs.push(`${encodeURIComponent(key)}=${markRedacted(tracker, "jwt")}`);
    } else if (API_KEY_QUERY_PARAMS.has(field)) {
      redactedPairs.push(`${encodeURIComponent(key)}=${markRedacted(tracker, "api_key")}`);
    } else if (SENSITIVE_QUERY_PARAMS.has(field)) {
      redactedPairs.push(`${encodeURIComponent(key)}=${markRedacted(tracker, "token")}`);
    } else {
      const scrubbed = redactInlineSecrets(val, tracker);
      if (scrubbed !== val) {
        redactedPairs.push(`${encodeURIComponent(key)}=${scrubbed}`);
      } else {
        redactedPairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(val)}`);
      }
    }
  }

  const rebuiltPath = pathSegments.join("/") || "/";
  const queryPart = redactedPairs.length > 0 ? `?${redactedPairs.join("&")}` : "";
  return {
    redactedUrl: `${urlObj.origin}${rebuiltPath}${queryPart}`,
    queryKeys: Array.from(queryKeySet).sort(),
  };
}

export function redactionTypeForKey(field        )         {
  if (field.includes("apikey")) return "api_key";
  if (field.includes("token") || field === "jwt") return "token";
  if (field.includes("cookie")) return "cookie";
  return "secret";
}

/** `maxItems` is how many entries of a list are kept. */
export function redactJsonValue(val         , tracker                  , depth = 0, maxItems = 20)          {
  if (!tracker.enabled) return val;
  if (typeof val === "string") return redactInlineSecrets(val, tracker);
  if (typeof val !== "object" || val === null) return val;
  // Anything deeper is dropped rather than returned unchecked.
  if (depth > MAX_JSON_REDACTION_DEPTH) return "[TRUNCATED:depth]";
  if (Array.isArray(val)) {
    return val.slice(0, maxItems).map((item) => redactJsonValue(item, tracker, depth + 1, maxItems));
  }
  const out                          = {};
  for (const [k, v] of Object.entries(val                           )) {
    const field = normalizeFieldName(k);
    if (SENSITIVE_JSON_KEYS.has(field) && v !== null && v !== undefined) {
      const isJwt = typeof v === "string" && JWT_EXACT_RE.test(v.trim());
      out[k] = markRedacted(tracker, isJwt ? "jwt" : redactionTypeForKey(field));
    } else {
      out[k] = redactJsonValue(v, tracker, depth + 1, maxItems);
    }
  }
  return out;
}

/** Redacts a body that is not valid JSON: form data, cut-off JSON, HTML or plain text. */
export function redactTextBody(text        , tracker                  )         {
  if (!tracker.enabled) return text;
  if (FORM_BODY_RE.test(text)) {
    return text
      .split("&")
      .map((pair) => {
        const eq = pair.indexOf("=");
        let name = pair.slice(0, eq);
        try {
          name = decodeURIComponent(name.replace(/\+/g, " "));
        } catch {
          // Keep the raw name.
        }
        const field = normalizeFieldName(name);
        if (SENSITIVE_QUERY_PARAMS.has(field) || SENSITIVE_JSON_KEYS.has(field)) {
          return `${pair.slice(0, eq)}=${markRedacted(tracker, redactionTypeForKey(field))}`;
        }
        return redactInlineSecrets(pair, tracker);
      })
      .join("&");
  }
  const withoutPairs = text.replace(LOOSE_JSON_PAIR_RE, (full, key        , colon        ) => {
    const field = normalizeFieldName(key);
    return SENSITIVE_JSON_KEYS.has(field)
      ? `"${key}"${colon}"${markRedacted(tracker, redactionTypeForKey(field))}"`
      : full;
  });
  return redactInlineSecrets(withoutPairs, tracker);
}
