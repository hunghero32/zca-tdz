import { describe, it, expect } from "vitest";
import { toIncomingMessage } from "../../src/zalo-oa/backfillMessage.js";
import { ZaloThreadKind } from "../../src/zalo/types.js";

describe("toIncomingMessage", () => {
  it("maps a user text message (src=1 -> not self)", () => {
    const out = toIncomingMessage({ message_id: "m1", src: 1, time: 300, type: "text", message: "hi" }, "user-A");
    expect(out).not.toBeNull();
    expect(out!.timeMs).toBe(300);
    expect(out!.msg.kind).toBe(ZaloThreadKind.OaUser);
    expect(out!.msg.threadId).toBe("user-A");
    expect(out!.msg.msgId).toBe("m1");
    expect(out!.msg.isSelf).toBe(false);
    expect(out!.msg.text).toBe("hi");
    expect(out!.msg.classified).toEqual({ kind: "text", text: "hi" });
    expect(out!.msg.quoteSrc.ts).toBe("300");
  });

  it("maps an OA-sent message (src=0 -> self)", () => {
    const out = toIncomingMessage({ message_id: "m2", src: 0, time: 400, type: "text", message: "reply" }, "user-A");
    expect(out!.msg.isSelf).toBe(true);
  });

  it("maps an image message to a media classified value", () => {
    const out = toIncomingMessage({ message_id: "m3", src: 1, time: 500, type: "photo", url: "https://x/y.jpg" }, "user-A");
    expect(out!.msg.classified).toMatchObject({ kind: "media", mediaType: "image", href: "https://x/y.jpg" });
  });

  it("maps a link message with links array to text URL", () => {
    const out = toIncomingMessage({
      message_id: "m4",
      src: 1,
      time: 600,
      type: "link",
      links: [{ title: "Dell Precision 7760", url: "https://thegioiso365.vn/san-pham/dell-7760/" }],
    }, "user-A");
    expect(out).not.toBeNull();
    expect(out!.msg.text).toBe("https://thegioiso365.vn/san-pham/dell-7760/");
    expect(out!.msg.classified).toEqual({ kind: "text", text: "https://thegioiso365.vn/san-pham/dell-7760/" });
    expect(out!.msg.quoteSrc.content).toBe("https://thegioiso365.vn/san-pham/dell-7760/");
  });

  it("maps a link message with top-level url when links array is absent", () => {
    const out = toIncomingMessage({ message_id: "m5", src: 1, time: 700, type: "link", url: "https://example.com" }, "user-A");
    expect(out!.msg.classified).toEqual({ kind: "text", text: "https://example.com" });
  });

  it("returns null when message_id is missing", () => {
    expect(toIncomingMessage({ src: 1, time: 1, type: "text", message: "x" }, "user-A")).toBeNull();
  });
});
