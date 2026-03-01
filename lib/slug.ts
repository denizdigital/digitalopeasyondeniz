const map: Record<string, string> = {
  "ç": "c",
  "ğ": "g",
  "ı": "i",
  "İ": "i",
  "ö": "o",
  "ş": "s",
  "ü": "u",
  "Ç": "c",
  "Ğ": "g",
  "Ö": "o",
  "Ş": "s",
  "Ü": "u",
};

export function toSlug(input: string) {
  const lowered = input
    .trim()
    .split("")
    .map((ch) => (map[ch] ? map[ch] : ch))
    .join("")
    .toLowerCase();

  return lowered
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
