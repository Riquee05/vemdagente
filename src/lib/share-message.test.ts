import { describe, expect, it, vi } from "vitest";
import { copyMessage, shareMessage } from "./share-message";

describe("community sharing", () => {
  const url = "https://example.org";
  const text = `Conheça o projeto: ${url}`;

  it("copies the full prepared message and reports success", async () => {
    const write = vi.fn(async (_text: string) => undefined);
    expect(await copyMessage(text, write)).toBe("copied");
    expect(write).toHaveBeenCalledWith(text);
  });

  it("reports missing or denied clipboard access", async () => {
    expect(await copyMessage(text)).toBe("copy-failed");
    expect(
      await copyMessage(text, async () => {
        throw new Error("Permission denied");
      }),
    ).toBe("copy-failed");
  });

  it("passes the link only once when native sharing is available", async () => {
    const share = vi.fn(async (_data: { title: string; text: string; url: string }) => undefined);
    expect(await shareMessage(text, url, share)).toBe("shared");
    expect(share).toHaveBeenCalledWith({
      title: "Vem da Gente",
      text: "Conheça o projeto:",
      url,
    });
  });

  it("distinguishes cancellation from an unavailable or failed share", async () => {
    expect(await shareMessage(text, url)).toBe("share-failed");
    expect(
      await shareMessage(text, url, async () => {
        throw new DOMException("Cancelled", "AbortError");
      }),
    ).toBe("cancelled");
    expect(
      await shareMessage(text, url, async () => {
        throw new Error("Unavailable");
      }),
    ).toBe("share-failed");
  });
});
