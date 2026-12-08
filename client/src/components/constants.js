import { getNames,getCode } from "country-list";

export const weatherText = {
    0:  "\u2600\uFE0F Clear",
    1:  "\u{1F324}\uFE0F Mainly clear",
    2:  "\u26C5 Partly cloudy",
    3:  "\u2601\uFE0F Overcast",
    45: "\u{1F32B}\uFE0F Fog",
    48: "\u{1F32B}\uFE0F Fog",
    51: "\u{1F326}\uFE0F Light drizzle",
    53: "\u{1F326}\uFE0F Drizzle",
    55: "\u{1F327}\uFE0F Heavy drizzle",
    61: "\u{1F327}\uFE0F Light rain",
    63: "\u{1F327}\uFE0F Rain",
    65: "\u{1F327}\uFE0F Heavy rain",
    71: "\u{1F328}\uFE0F Light snow",
    73: "\u{1F328}\uFE0F Snow",
    75: "\u2744\uFE0F Heavy snow",
    80: "\u{1F326}\uFE0F Showers",
    81: "\u{1F327}\uFE0F Showers",
    82: "\u26C8\uFE0F Heavy showers",
    95: "\u26C8\uFE0F Thunderstorm",
    96: "\u26C8\uFE0F Hailstorm",
    99: "\u26C8\uFE0F Hailstorm",
  };
  
  export const LANGUAGES = [
    { code: "en", name: "English" }, { code: "el", name: "Greek" },
    { code: "es", name: "Spanish" }, { code: "fr", name: "French" },
    { code: "de", name: "German" }, { code: "it", name: "Italian" },
    { code: "pt", name: "Portuguese" }, { code: "nl", name: "Dutch" },
    { code: "pl", name: "Polish" }, { code: "ru", name: "Russian" },
    { code: "tr", name: "Turkish" }, { code: "ar", name: "Arabic" },
    { code: "ja", name: "Japanese" }, { code: "ko", name: "Korean" },
    { code: "zh-CN", name: "Chinese (Simplified)" }, { code: "zh-TW", name: "Chinese (Traditional)" },
    { code: "hi", name: "Hindi" }, { code: "th", name: "Thai" },
    { code: "vi", name: "Vietnamese" }, { code: "id", name: "Indonesian" },
    { code: "sv", name: "Swedish" }, { code: "no", name: "Norwegian" },
    { code: "da", name: "Danish" }, { code: "fi", name: "Finnish" },
    { code: "cs", name: "Czech" }, { code: "hu", name: "Hungarian" },
    { code: "ro", name: "Romanian" }, { code: "bg", name: "Bulgarian" },
    { code: "he", name: "Hebrew" }, { code: "uk", name: "Ukrainian" },
  ];

  export const COUNTRIES = getNames()
  .map(name => ({ name, code: getCode(name) }))
  .filter(c => c.code)               
  .sort((a, b) => a.name.localeCompare(b.name));

// "2026-12-12" -> "Sat 12 Dec"
export function formatDay(date) {
  return new Date(date + "T00:00").toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
