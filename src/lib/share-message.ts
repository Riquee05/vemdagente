type ClipboardWriter = (text: string) => Promise<void>;
type NativeShare = (data: { title: string; text: string; url: string }) => Promise<void>;

export async function copyMessage(
  text: string,
  write?: ClipboardWriter,
): Promise<"copied" | "copy-failed"> {
  if (!write) return "copy-failed";
  try {
    await write(text);
    return "copied";
  } catch {
    return "copy-failed";
  }
}

export async function shareMessage(
  text: string,
  url: string,
  share?: NativeShare,
): Promise<"shared" | "cancelled" | "share-failed"> {
  if (!share) return "share-failed";
  try {
    // The prepared messages include the link at the end; native sharing has its own URL field.
    const message = text.endsWith(url) ? text.slice(0, -url.length).trimEnd() : text;
    await share({ title: "Vem da Gente", text: message, url });
    return "shared";
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "name" in error &&
      error.name === "AbortError"
    )
      return "cancelled";
    return "share-failed";
  }
}
