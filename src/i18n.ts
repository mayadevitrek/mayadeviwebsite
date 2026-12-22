export const languages = {
  en: "English",
  fr: "Français",
  zh: "简体中文",
  th: "ไทย",
  es: "Español",
  ja: "日本語",
  ko: "한국어",
  de: "Deutsch",
};
export type Locale = keyof typeof languages;
export const locales = Object.keys(languages) as Locale[];
export let locale: Locale = "en";
let messages: Record<string, string> = {};
const dictionaries = import.meta.glob<Record<string, string>>(
  "./locales/*.json",
  { import: "default" },
);
let request = 0;
export function preferredLanguage() {
  try {
    const saved = localStorage.getItem("language") as Locale;
    if (locales.includes(saved)) return saved;
  } catch {
    /* Storage may be disabled. */
  }
  return "en";
}

export async function chooseLanguage(code: Locale) {
  const id = ++request;
  const next =
    code === "en" ? {} : await dictionaries["./locales/" + code + ".json"]();
  if (id !== request) return;
  messages = next;
  locale = code;
  document.documentElement.lang = code;
  try {
    localStorage.setItem("language", code);
  } catch {
    /* Use the current page only. */
  }
  window.dispatchEvent(new Event("language-selected"));
}

export function translate(value: string): string {
  if (locale === "en" || !value.trim()) return value;
  const key = value.trim().replace(/\s+/g, " ");
  const text = Object.hasOwn(messages, key) && messages[key];
  if (text) return value.replace(value.trim(), () => text);
  const month = key.match(/^Ask about ([A-Z][a-z]{2}) on WhatsApp$/);
  if (month) return messages[month[1]] + " · " + messages["Chat on WhatsApp"];
  const watch = key.match(/^Watch from day (\d+)$/);
  if (watch && locale === "zh") return "从第" + watch[1] + "天开始观看";
  const prefix = key.match(/^(Save|Enlarge|Edit) (.+)$/);
  if (prefix) return translate(prefix[1]) + " " + translate(prefix[2]);
  // Date lists, durations and controls that include a day number.
  if (/^[A-Z][a-z]{2}(?:, | · )[A-Z][a-z]{2}/.test(key))
    return value.replace(/[A-Z][a-z]{2}/g, (word) => messages[word] || word);
  return value.replace(/^(Watch from day|Day|Up to) | days$/g, (part) =>
    part.replace(part.trim(), messages[part.trim()] || part.trim()),
  );
}
