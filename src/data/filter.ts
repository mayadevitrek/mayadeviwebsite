import { height, treks, months, type Trek } from "./treks.ts";
export const blank = {
  region: "",
  days: "",
  level: "",
  altitude: "",
  month: "",
  budget: "",
  type: "",
  scenery: "",
  experience: "",
};
export type Answers = typeof blank;
export function priceFits(t: Trek, budget: string) {
  return !budget || t.price === null || t.price <= Number(budget);
}
export function match(
  a: Answers,
  query = "",
  localize?: (s: string) => string,
) {
  return treks.filter(
    (t) =>
      [t.name, t.region, t.type, t.scenery, t.peak, "Trek"]
        .flatMap((value) => (localize ? [value, localize(value)] : [value]))
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (!a.days || t.stages.length <= Number(a.days)) &&
      (!a.altitude || height(t) <= Number(a.altitude)) &&
      priceFits(t, a.budget) &&
      (!a.region || a.region === t.region) &&
      (!a.type || a.type === t.type) &&
      (!a.level || a.level === t.level) &&
      (!a.month || t.months.includes(months.indexOf(a.month) + 1)),
  );
}
export function recommend(a: Answers) {
  return match(a)
    .map((t) => {
      const reasons: string[] = [];
      let score = 0;
      if (t.scenery === a.scenery) {
        reasons.push("Preferred scenery: " + t.scenery.toLowerCase());
        score += 2;
      }
      if (
        (a.experience === "First trek" && t.level === "Moderate") ||
        (a.experience === "Some trekking" && t.level === "Challenging") ||
        (a.experience === "Experienced" && t.level === "Strenuous")
      ) {
        score++;
        reasons.push("Suggested difficulty for your experience");
      }
      if (a.days) reasons.push(t.stages.length + " days fit your schedule");
      if (a.month) reasons.push(a.month + " is in the typical season");
      if (a.altitude) reasons.push("Within your sample altitude limit");
      if (a.level) reasons.push("Requested difficulty");
      if (a.budget)
        reasons.push(
          t.price === null
            ? "Budget match unknown — request a quote"
            : "Within budget",
        );
      return { t, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

// Only non-contact catalog preferences appear in shareable URLs.
export function catalogQuery(a: Answers) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(a))
    if (value) params.set(key, value);
  return params.toString();
}
export function fromQuery(search: string): Answers {
  const params = new URLSearchParams(search);
  const pick = (key: string, allowed: string[]) => {
    const v = params.get(key) || "";
    return allowed.includes(v) ? v : "";
  };
  const count = (key: string) => {
    const v = params.get(key) || "";
    return /^[1-9]\d{0,7}$/.test(v) ? v : "";
  };
  return {
    ...blank,
    region: pick(
      "region",
      treks.map((t) => t.region),
    ),
    month: pick("month", months),
    days: count("days"),
    level: pick(
      "level",
      treks.map((t) => t.level),
    ),
    type: pick(
      "type",
      treks.map((t) => t.type),
    ),
    altitude: count("altitude"),
    budget: count("budget"),
  };
}
