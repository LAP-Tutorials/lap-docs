export type CommentTextToken =
  | { type: "text"; value: string }
  | { type: "link"; raw: string; display: string; href: string }
  | { type: "mention"; value: string };

const MENTION_PATTERN = /(^|[^a-z0-9_.-])(@[a-z0-9_-]{3,20})(?![a-z0-9_-])/gi;

// Match pasted URLs starting with http(s):// or www. with a boundary before the URL
// so emails (user@www.site.com), subdomains (sub.www.site.com), hyphenated hosts
// (non-www.site.com), and glued words (myhttps://site.com) are not misparsed.
// Authority excludes sentence punctuation (, ; ! ? ' " ( ) [ ]) before / ? # so
// adjacent prose like "(https://a.com)" or "https://a.com,@user" cleanly stops
// at the domain boundary while paths/queries/fragments still permit them.
const URL_CANDIDATE_PATTERN =
  /(^|[^a-zA-Z0-9@])(https?:\/\/(?:[^\s/?#<>"{}|\\^`',;!()[\]]|\[[0-9a-fA-F:]+\])+(?:[/?#][^\s<>"{}|\\^`]*)?)|(^|[^a-zA-Z0-9./@-])(www\.(?:[^\s/?#<>"{}|\\^`',;!()[\]]|\[[0-9a-fA-F:]+\])+(?:[/?#][^\s<>"{}|\\^`]*)?)/gi;

const TRAILING_PUNCTUATION = new Set([
  ".",
  ",",
  ";",
  ":",
  "!",
  "?",
  "'",
  '"',
  "’",
  "”",
  "‘",
  "“",
  "…",
  "]",
  "}",
  ">",
]);

function countOccurrences(text: string, target: string): number {
  let count = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === target) count += 1;
  }
  return count;
}

function trimTrailingUrlPunctuation(candidate: string): string {
  let end = candidate.length;

  while (end > 0) {
    const ch = candidate[end - 1];

    if (ch === ")") {
      const slice = candidate.slice(0, end);
      if (countOccurrences(slice, ")") > countOccurrences(slice, "(")) {
        end -= 1;
        continue;
      }
      break;
    }

    if (ch === "]") {
      const slice = candidate.slice(0, end);
      if (countOccurrences(slice, "]") > countOccurrences(slice, "[")) {
        end -= 1;
        continue;
      }
      break;
    }

    if (TRAILING_PUNCTUATION.has(ch)) {
      end -= 1;
      continue;
    }

    break;
  }

  return candidate.slice(0, end);
}

export function validateCommentUrl(
  candidate: string,
): { display: string; href: string } | null {
  if (!candidate || /[\s\u0000-\u001F\u007F]/.test(candidate)) {
    return null;
  }

  const normalizedInput = /^www\./i.test(candidate)
    ? `https://${candidate}`
    : candidate;

  const schemeMatch = /^https?:\/\//i.exec(normalizedInput);
  if (!schemeMatch) {
    return null;
  }

  const afterScheme = normalizedInput.slice(schemeMatch[0].length);
  const authority = afterScheme.split(/[/?#]/, 1)[0] || "";
  if (!authority || authority.includes("@")) {
    return null;
  }

  const rawHost = authority.replace(/:\d+$/, "");
  const isRawIpv6 = rawHost.startsWith("[") && rawHost.endsWith("]");
  if (
    !rawHost ||
    (!isRawIpv6 && rawHost.toLowerCase() !== "localhost" && !rawHost.includes("."))
  ) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(normalizedInput);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  if (parsed.username !== "" || parsed.password !== "") {
    return null;
  }

  const hostname = parsed.hostname;
  if (!hostname || /[\s\u0000-\u001F\u007F]/.test(hostname)) {
    return null;
  }

  const isHostnameIpv6 = hostname.startsWith("[") && hostname.endsWith("]");
  if (
    !isHostnameIpv6 &&
    hostname !== "localhost" &&
    (!hostname.includes(".") ||
      hostname.startsWith(".") ||
      hostname.endsWith(".") ||
      hostname.includes(".."))
  ) {
    return null;
  }

  return {
    display: candidate,
    href: parsed.toString(),
  };
}

type Span =
  | {
      start: number;
      end: number;
      token: Extract<CommentTextToken, { type: "link" }>;
    }
  | {
      start: number;
      end: number;
      token: Extract<CommentTextToken, { type: "mention" }>;
    };

function pushTextSegments(
  tokens: CommentTextToken[],
  segment: string,
): void {
  if (!segment) return;
  const last = tokens[tokens.length - 1];
  if (last && last.type === "text") {
    last.value += segment;
  } else {
    tokens.push({ type: "text", value: segment });
  }
}

export function tokenizeCommentText(content: string): CommentTextToken[] {
  if (!content) return [];

  const spans: Span[] = [];
  const suppressedRanges: Array<{ start: number; end: number }> = [];

  URL_CANDIDATE_PATTERN.lastIndex = 0;
  for (const match of content.matchAll(URL_CANDIDATE_PATTERN)) {
    const matchIndex = match.index ?? 0;
    const prefix = match[1] ?? match[3] ?? "";
    const rawCandidate = match[2] ?? match[4] ?? "";
    if (!rawCandidate) continue;

    const start = matchIndex + prefix.length;
    const trimmed = trimTrailingUrlPunctuation(rawCandidate);
    if (!trimmed) continue;

    const validated = validateCommentUrl(trimmed);
    const end = start + trimmed.length;
    suppressedRanges.push({ start, end });

    if (validated) {
      spans.push({
        start,
        end,
        token: {
          type: "link",
          raw: trimmed,
          display: validated.display,
          href: validated.href,
        },
      });
    }
  }

  // Scan gaps outside URL candidates so @handles inside URLs (e.g. youtube.com/@channel)
  // are never split into mention spans, even when links render as plain text.
  const gaps: Array<{ start: number; end: number }> = [];
  let gapCursor = 0;
  for (const range of suppressedRanges) {
    if (range.start > gapCursor) {
      gaps.push({ start: gapCursor, end: range.start });
    }
    gapCursor = Math.max(gapCursor, range.end);
  }
  if (gapCursor < content.length) {
    gaps.push({ start: gapCursor, end: content.length });
  }

  for (const gap of gaps) {
    const slice = content.slice(gap.start, gap.end);
    MENTION_PATTERN.lastIndex = 0;
    for (const match of slice.matchAll(MENTION_PATTERN)) {
      const matchIndex = match.index ?? 0;
      const prefix = match[1];
      const mention = match[2];
      const mentionStart = gap.start + matchIndex + prefix.length;
      const mentionEnd = mentionStart + mention.length;

      // Ensure a mention starting at index 0 of a gap does not falsely attach
      // immediately after an alphanumeric/dot/underscore/hyphen character.
      if (matchIndex === 0 && prefix === "" && gap.start > 0) {
        const prevChar = content[gap.start - 1];
        if (/[a-z0-9_.-]/i.test(prevChar)) {
          continue;
        }
      }

      spans.push({
        start: mentionStart,
        end: mentionEnd,
        token: { type: "mention", value: mention },
      });
    }
  }

  spans.sort((a, b) => a.start - b.start);

  const tokens: CommentTextToken[] = [];
  let cursor = 0;
  for (const span of spans) {
    if (span.start < cursor) continue;
    if (span.start > cursor) {
      pushTextSegments(tokens, content.slice(cursor, span.start));
    }
    tokens.push(span.token);
    cursor = span.end;
  }
  if (cursor < content.length) {
    pushTextSegments(tokens, content.slice(cursor));
  }

  return tokens;
}

export function stripCommentLinks(content: string): string {
  const tokens = tokenizeCommentText(content);
  return tokens
    .map((token) => (token.type === "link" ? " " : token.value))
    .join("");
}

const NON_TRANSLATABLE_CHARS =
  /[\s!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~\u00A0\u00A1\u00AB\u00B7\u00BB\u00BF\u2000-\u206F\u3000-\u303F\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65]/g;

export function hasTranslatableText(text: string): boolean {
  return text.replace(NON_TRANSLATABLE_CHARS, "").length > 0;
}

export function isLinkOnlyComment(content: string): boolean {
  const tokens = tokenizeCommentText(content);
  let hasLink = false;
  for (const token of tokens) {
    if (token.type === "link") {
      hasLink = true;
    } else if (hasTranslatableText(token.value)) {
      return false;
    }
  }
  return hasLink;
}

export function maskCommentLinks(content: string): {
  maskedText: string;
  hasLinks: boolean;
  convertPreservingPlaceholders: (
    input: string,
    converter: (segment: string) => string,
  ) => string;
  restore: (translated: string) => string;
} {
  const tokens = tokenizeCommentText(content);
  const links: string[] = [];

  let tag = "LAPURL";
  const upper = content.toUpperCase();
  while (upper.includes(tag)) {
    tag += "X";
  }

  const maskedParts: string[] = [];
  for (const token of tokens) {
    if (token.type === "link") {
      const idx = links.length;
      links.push(token.raw);
      maskedParts.push(`[[${tag}_${idx}]]`);
    } else {
      maskedParts.push(token.value);
    }
  }

  if (links.length === 0) {
    return {
      maskedText: content,
      hasLinks: false,
      convertPreservingPlaceholders: (input, converter) => converter(input),
      restore: (translated) => translated,
    };
  }

  const escapedTag = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const exactPlaceholderSplit = new RegExp(`(\\[\\[${escapedTag}_\\d+\\]\\])`, "g");
  const restorePattern = new RegExp(
    `(?:(?:\\[\\s*\\[|［\\s*［|【\\s*【|\\[|［|【)\\s*)?\\b${escapedTag}\\s*[_-]?\\s*(\\d+)\\b(?:\\s*(?:\\]\\s*\\]|］\\s*］|】\\s*】|\\]|］|】))?`,
    "gi",
  );

  return {
    maskedText: maskedParts.join(""),
    hasLinks: true,
    convertPreservingPlaceholders: (input, converter) =>
      input
        .split(exactPlaceholderSplit)
        .map((part, idx) => (idx % 2 === 1 ? part : converter(part)))
        .join(""),
    restore: (translated) =>
      translated.replace(restorePattern, (fullMatch, indexStr) => {
        const index = Number(indexStr);
        return Number.isInteger(index) && index >= 0 && index < links.length
          ? links[index]
          : fullMatch;
      }),
  };
}
