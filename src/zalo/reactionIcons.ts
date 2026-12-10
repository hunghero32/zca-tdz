// Map zca-js / Zalo OA Reactions codes (e.g. "/-heart") to a human emoji for Chatwoot.
const REACTION_EMOJI: Record<string, string> = {
  "/-heart": "❤️",
  "/-strong": "👍",
  ":>": "😆",
  "--b": "😆",
  ":o": "😮",
  ":-((": "😢",
  ":-h": "😡",
  ":-*": "😘",
  ":')": "😂",
  "/-rose": "🌹",
  "/-break": "💔",
  "/-weak": "👎",
  ";xx": "😍",
  "/-ok": "👌",
  "/-thanks": "🙏",
  "/-no": "🚫",
};

const EMOJI_TO_ZCA_CODE: Record<string, string> = {
  "❤️": "/-heart",
  "❤": "/-heart",
  "👍": "/-strong",
  "😆": ":>",
  "😂": ":')",
  "😮": ":o",
  "😢": ":-(",
  "😡": ":-h",
  "👎": "/-weak",
};
// Fix exact zca-js CRY code ":-((":
EMOJI_TO_ZCA_CODE["😢"] = ":-((";

const EMOJI_TO_OA_CODE: Record<string, string> = {
  "❤️": "/-heart",
  "❤": "/-heart",
  "👍": "/-strong",
  "😆": ":>",
  "😂": "--b",
  "😮": ":o",
  "😢": ":-(",
  "😡": ":-h",
};
EMOJI_TO_OA_CODE["😢"] = ":-((";

const REMOVED = "";

export function isReactionRemoval(code: string): boolean {
  return code === REMOVED || code === "/-remove";
}

export function reactionEmoji(code: string): string {
  if (isReactionRemoval(code)) return "";
  return REACTION_EMOJI[code] ?? "❤️";
}

export function emojiToZaloCode(emoji: string): string {
  const clean = (emoji || "").trim();
  if (!clean) return "";
  return EMOJI_TO_ZCA_CODE[clean] ?? "/-heart";
}

export function emojiToOaReactIcon(emoji: string): string {
  const clean = (emoji || "").trim();
  if (!clean) return "/-remove";
  return EMOJI_TO_OA_CODE[clean] ?? "/-heart";
}
