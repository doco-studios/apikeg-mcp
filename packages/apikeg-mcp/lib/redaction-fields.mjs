// Generated. Changes made here are overwritten.
/**
 * The exact fields `distill_har_capture` redacts. `cluster_logs` matches the same names. The code and every public description read
 * these lists, so what is published is what is enforced.
 */
export const HAR_REDACTED_FIELDS = {
  /** Credential headers, request and response. The whole credential is replaced. */
  headers: [
    "Authorization",
    "Proxy-Authorization",
    "X-Api-Key",
    "Api-Key",
    "ApiKey",
    "X-Goog-Api-Key",
    "Xi-Api-Key",
    "X-Functions-Key",
    "X-Auth-Token",
    "X-Access-Token",
    "X-Csrf-Token",
    "X-Xsrf-Token",
    "X-Amz-Security-Token",
    "X-Session-Token",
    "X-Supabase-Auth",
    "X-Shopify-Access-Token",
    "Private-Token",
    "Stripe-Signature",
    "X-Hub-Signature-256",
  ],
  /** Headers whose cookie values are all replaced. Cookie names and attributes are kept. */
  cookies: ["Cookie", "Set-Cookie"],
  /** URL query parameters, and the same names in form-encoded bodies. */
  queryParams: [
    "api_key",
    "key",
    "app_key",
    "client_secret",
    "x-goog-api-key",
    "token",
    "access_token",
    "refresh_token",
    "id_token",
    "auth_token",
    "session_token",
    "session_id",
    "csrf_token",
    "jwt",
    "sig",
    "signature",
    "x-amz-signature",
    "x-amz-security-token",
    "x-amz-credential",
    "password",
    "passwd",
    "pwd",
    "secret",
  ],
  /** JSON property names in request and response bodies, at any depth. */
  jsonKeys: [
    "authorization",
    "proxy_authorization",
    "cookie",
    "set_cookie",
    "access_token",
    "refresh_token",
    "id_token",
    "auth_token",
    "session_token",
    "token",
    "jwt",
    "api_key",
    "x_api_key",
    "client_secret",
    "secret",
    "secret_key",
    "secret_access_key",
    "private_key",
    "password",
    "passwd",
    "pwd",
    "passphrase",
    "credit_card",
    "card_number",
    "cvv",
    "ssn",
  ],
  /** Values recognised by their shape wherever they appear in a header, query value or body. */
  valuePatterns: [
    "Bearer tokens",
    "JSON Web Tokens",
    "Stripe secret and restricted keys",
    "GitHub tokens",
    "sk- style API keys",
    "AWS access key IDs",
    "Slack tokens",
    "passwords in URLs, such as postgres://user:password@host",
  ],
}         ;

/** Names match whatever their case, and with `-`, `_` or neither between words. */
export function normalizeFieldName(name        )         {
  return name.trim().toLowerCase().replace(/[-_]/g, "");
}

export function describeHarRedaction()         {
  const { headers, cookies, queryParams } = HAR_REDACTED_FIELDS;
  return `redacts the following fields: headers ${headers.join(", ")}; all ${cookies.join(" and ")} values; query and form parameters ${queryParams.join(", ")}; matching JSON body keys; and values shaped like Bearer tokens, JWTs or Stripe, GitHub, AWS, Slack and sk- keys, and passwords in URLs`;
}
