// A SHA-256 hash as hex: for names made from content (a recording, a file), and the account's tag in sync files.
export async function sha256Hex(data) {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
