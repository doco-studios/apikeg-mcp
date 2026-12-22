// Generated. Changes made here are overwritten.
/** Secret redaction for log text, which has no fixed structure: text, `key=value`, JSON or a mix. */
import { markRedacted, redactInlineSecrets, redactionTypeForKey,                       } from "./secret-redaction.mjs";
import { HAR_REDACTED_FIELDS, normalizeFieldName } from "./redaction-fields.mjs";

/** "key" alone names cache keys, map keys and so on, so it only counts inside a URL query. */
const QUERY_ONLY_NAMES = new Set(["key"]);
const LOG_FIELDS = new Set(
  [
    ...HAR_REDACTED_FIELDS.headers,
    ...HAR_REDACTED_FIELDS.cookies,
    ...HAR_REDACTED_FIELDS.queryParams,
    ...HAR_REDACTED_FIELDS.jsonKeys,
  ].map(normalizeFieldName),
);
/** Also matched at the end of a longer name, such as DB_PASSWORD. Short names would match by accident. */
const LOG_FIELD_ENDING_RE = new RegExp(`(?:${[...LOG_FIELDS].filter((name) => name.length >= 5).join("|")})$`);

/** A name and what separates it from its value: `name=`, `name: `, `"name":`, `\"name\":` or `--name `. */
const NAME_RE =
  /(?<![A-Za-z0-9_-])(?:--([A-Za-z][A-Za-z0-9_-]{1,60})(?:=|[ \t]{1,3})|([A-Za-z][A-Za-z0-9_-]{1,60})\\{0,3}["']?[ \t]{0,3}(?:=>|[=:])[ \t]{0,3})/g;
const VALUE_RE =
  /(\\{1,3}")(?:(?!\\{1,3}").)*(?:\\{1,3}")?|(")(?:[^"\\]|\\.)*"?|(')(?:[^'\\]|\\.)*'?|\[[^\]]*\]?|\{[^{}]*\}?|[^\s,;&"'<>(){}[\]\\]+/y;
/** Credentials that contain spaces: `Basic dXNlcg==`, or a scheme followed by a list of parameters. */
const AUTH_VALUE_RE = /(?:(?:Basic|Bearer|Token|ApiKey|Negotiate|NTLM)[ \t]+[^\s,;"'\\]+|(?:Digest|AWS4-HMAC-SHA256|Signature|OAuth)[ \t].*)/iy;
const COOKIE_VALUE_RE = /[^\s"'\\[{](?:="[^"]*"|[^"\\])*/y;
const NO_VALUE_RE = /^(?:null|undefined|nil)$/i;

const PEM_INLINE_RE = /-----BEGIN [A-Z0-9 ]{0,30}PRIVATE KEY-----.*?(?:-----END [A-Z0-9 ]{0,30}PRIVATE KEY-----|$)/g;
const PEM_END_RE = /-----END [A-Z0-9 ]{0,30}PRIVATE KEY-----/;

function isSecretName(name        , before        )          {
  const field = normalizeFieldName(name);
  if (QUERY_ONLY_NAMES.has(field)) return before === "?" || before === "&";
  return LOG_FIELDS.has(field) || LOG_FIELD_ENDING_RE.test(field);
}

function matchAt(pattern        , text        , index        )                         {
  pattern.lastIndex = index;
  return pattern.exec(text);
}

function redactNamedValues(line        , tracker                  )         {
  let out = "";
  let copied = 0;
  NAME_RE.lastIndex = 0;
  for (let m = NAME_RE.exec(line); m; m = NAME_RE.exec(line)) {
    const name = m[1] ?? m[2] ;
    if (!isSecretName(name, line[m.index - 1] ?? "")) continue;
    const start = NAME_RE.lastIndex;
    const field = normalizeFieldName(name);

    const spaced = field.endsWith("authorization")
      ? matchAt(AUTH_VALUE_RE, line, start)
      : field.endsWith("cookie")
        ? matchAt(COOKIE_VALUE_RE, line, start)
        : null;
    const value = spaced ?? matchAt(VALUE_RE, line, start);
    if (!value || value[0].startsWith("[REDACTED:") || NO_VALUE_RE.test(value[0])) continue;

    const quote = spaced ? "" : (value[1] ?? value[2] ?? value[3] ?? "");
    // A JSON number, list or object becomes a string so that the line stays valid JSON.
    const jsonQuote = !spaced && !quote && /["\\]["']?[ \t]*:[ \t]*$/.test(m[0]) ? '"' : quote;
    out += `${line.slice(copied, start)}${jsonQuote}${markRedacted(tracker, redactionTypeForKey(field))}${jsonQuote}`;
    copied = start + value[0].length;
    NAME_RE.lastIndex = copied;
  }
  return out + line.slice(copied);
}

export function redactLogLines(lines                   , tracker                  )           {
  let insidePrivateKey = false;
  return lines.map((line) => {
    if (insidePrivateKey) {
      const end = PEM_END_RE.exec(line);
      if (!end) return "[REDACTED:private_key]";
      insidePrivateKey = false;
      return `[REDACTED:private_key]${redactLine(line.slice(end.index + end[0].length), tracker)}`;
    }
    const begin = line.lastIndexOf("-----BEGIN ");
    insidePrivateKey =
      begin >= 0 && /^-----BEGIN [A-Z0-9 ]{0,30}PRIVATE KEY-----/.test(line.slice(begin, begin + 60)) && !PEM_END_RE.test(line.slice(begin));
    return redactLine(line, tracker);
  });
}

function redactLine(line        , tracker                  )         {
  const withoutKeys = line.includes("PRIVATE KEY-----")
    ? line.replace(PEM_INLINE_RE, () => markRedacted(tracker, "private_key"))
    : line;
  return redactInlineSecrets(redactNamedValues(withoutKeys, tracker), tracker);
}

export function describeLogRedaction()         {
  return "replaces the values of named secrets (the same header, cookie, query and JSON names as distill_har_capture, and longer names ending in one, such as DB_PASSWORD), private key blocks, passwords inside URLs, and values shaped like Bearer tokens, JWTs or Stripe, GitHub, AWS, Slack and sk- keys";
}
