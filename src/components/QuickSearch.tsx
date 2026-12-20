import {
  MapPin,
  CalendarDays,
  Clock3,
  ChartNoAxesColumnIncreasing,
  Search,
  ChevronDown,
} from "lucide-react";
import { base } from "./common";
import { treks, months } from "../data/treks";

const choices = [
  {
    key: "region",
    label: "Destination",
    icon: MapPin,
    placeholder: "All regions",
    options: [...new Set(treks.map((t) => t.region))],
  },
  {
    key: "month",
    label: "When",
    icon: CalendarDays,
    placeholder: "Any month",
    options: months,
  },
  {
    key: "days",
    label: "Duration",
    icon: Clock3,
    placeholder: "Any duration",
    options: [...new Set(treks.map((t) => t.stages.length))]
      .sort((a, b) => a - b)
      .map(String),
  },
  {
    key: "level",
    label: "Difficulty",
    icon: ChartNoAxesColumnIncreasing,
    placeholder: "All levels",
    options: ["Moderate", "Challenging", "Strenuous"],
  },
];
export default function QuickSearch() {
  return (
    <form
      id="find"
      className="quick"
      role="search"
      aria-label="Search journeys"
      action={base + "treks/"}
      method="get"
    >
      {choices.map(({ key, label, icon: Icon, options, placeholder }) => (
        <label key={key}>
          <Icon className="field-icon" />
          <span>{label}</span>
          <select name={key} aria-label={label}>
            <option value="">{placeholder}</option>
            {options.map((val, i) => (
              <option key={val} value={val}>
                {key === "days"
                  ? "Up to " + val + " days"
                  : key === "month"
                    ? new Intl.DateTimeFormat("en", {
                        month: "long",
                        timeZone: "UTC",
                      }).format(new Date(Date.UTC(2025, i, 1)))
                    : val}
              </option>
            ))}
          </select>
          <ChevronDown size={15} className="down" />
        </label>
      ))}
      <button className="btn green">
        <Search size={20} />
        Find Treks
      </button>
    </form>
  );
}
