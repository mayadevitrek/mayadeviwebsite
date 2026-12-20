import { company } from "./content.ts";
import type { Answers } from "./filter.ts";

export const contactNumber =
  "+" + company.whatsapp.slice(0, 3) + " " + company.whatsapp.slice(3);
export const greeting = "Namaste Maya Devi Trekking!";
export const whatsAppUrl = (message: string) =>
  "https://wa.me/" + company.whatsapp + "?text=" + encodeURIComponent(message);

const answerLabels: Record<keyof Answers, string> = {
  region: "Region",
  days: "Days available",
  level: "Difficulty",
  altitude: "Altitude limit (m)",
  month: "Travel month",
  budget: "Budget per person (USD)",
  type: "Trek type",
  scenery: "Preferred scenery",
  experience: "Experience",
};

export function preferenceMessage(
  a: Answers,
  names: string[],
  query = "",
  finder = true,
) {
  const keys: (keyof Answers)[] = finder
    ? ["days", "experience", "level", "scenery", "month", "altitude", "budget"]
    : ["region", "month", "days", "level", "type", "altitude", "budget"];
  return [
    greeting,
    finder
      ? "Could you recommend a trek for me?"
      : "Could you help me plan a trek with these preferences?",
    ...(query ? ["Search: " + query] : []),
    ...keys.map((k) => answerLabels[k] + ": " + (a[k] || "Any")),
    "Matching treks: " +
      (names.join(", ") || "No exact match. Please suggest alternatives."),
  ].join("\n");
}

export const trekMessage = (name: string, month?: string) =>
  greeting +
  "\nI’m interested in the " +
  name +
  " trek" +
  (month ? " in " + month : "") +
  ". Could you confirm conditions, dates and pricing?";
