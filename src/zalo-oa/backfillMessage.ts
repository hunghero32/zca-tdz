import { IncomingMessage, ZaloThreadKind } from "../zalo/types.js";
import { ClassifiedMessage } from "../zalo/classify.js";

const IMAGE_TYPES = new Set(["photo", "image", "gif", "sticker"]);
const FILE_TYPES = new Set(["file", "doc"]);

function fetchable(href: string): boolean { return /^https?:\/\//i.test(href); }

function classify(type: string, text: string, url: string, linkUrls: string[] = [], linkTitle = ""): ClassifiedMessage {
  if (IMAGE_TYPES.has(type) && fetchable(url)) {
    return { kind: "media", mediaType: "image", href: url, filename: url.split("/").pop()?.split("?")[0] || "image.jpg", caption: text };
  }
  if (FILE_TYPES.has(type) && fetchable(url)) {
    return { kind: "media", mediaType: "file", href: url, filename: url.split("/").pop()?.split("?")[0] || "file", caption: "" };
  }
  if (type === "link") {
    const resolved = text || linkUrls.join("\n") || url || linkTitle;
    if (resolved) return { kind: "text", text: resolved };
  }
  if (text) return { kind: "text", text };
  return { kind: "fallback", text: `[${type || "tin"}]` };
}

/**
 * Convert one raw conversation-API message into an IncomingMessage. Defensive about field
 * names (the Zalo history shape is not fully documented). Returns null when the message has
 * no id (cannot be deduped/relayed safely).
 */
export function toIncomingMessage(raw: unknown, userId: string): { msg: IncomingMessage; timeMs: number } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, any>;
  const msgId = String(r.message_id ?? r.msg_id ?? "");
  if (!msgId) return null;
  const timeMs = Number(r.time ?? r.timestamp ?? 0);
  const isSelf = Number(r.src) === 0;
  const type = String(r.type ?? "text");
  const text = typeof r.message === "string" ? r.message : (typeof r.text === "string" ? r.text : "");
  const links: any[] = Array.isArray(r.links) ? r.links : [];
  const firstLink = links[0] && typeof links[0] === "object" ? links[0] : undefined;
  const linkUrls = links.map((l) => (l && typeof l.url === "string" ? l.url : "")).filter(Boolean);
  const linkTitle = typeof firstLink?.title === "string" ? firstLink.title : "";
  const url = typeof r.url === "string" ? r.url : (typeof r.href === "string" ? r.href : (linkUrls[0] ?? ""));
  const classified = classify(type, text, url, linkUrls, linkTitle);
  const body = classified.kind === "media" ? classified.caption : (classified.kind === "text" ? classified.text : text);
  const customerName = isSelf ? String(r.to_display_name || "") : String(r.from_display_name || "");
  const customerAvatar = (isSelf ? r.to_avatar : r.from_avatar) || r.from_avatar || r.to_avatar;
  const msg: IncomingMessage = {
    kind: ZaloThreadKind.OaUser,
    threadId: userId,
    msgId,
    senderUid: userId,
    senderName: customerName,
    ...(customerAvatar ? { senderAvatar: String(customerAvatar) } : {}),
    text: body,
    classified,
    isSelf,
    quoteSrc: { uidFrom: userId, msgId, cliMsgId: "", msgType: type, ts: String(timeMs), content: text || url, ttl: 0 },
  };
  return { msg, timeMs };
}
