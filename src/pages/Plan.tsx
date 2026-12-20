import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Copy, Download } from "lucide-react";
import { byId, treks } from "../data/treks";
import { company } from "../data/content";
import { base, Label, useQuery } from "../components/common";
const steps = [
  "Where would you like to go?",
  "When could you travel?",
  "Who’s coming along?",
  "How often do you trek?",
  "Your travel style",
  "Budget and requests",
  "Contact and review",
];
const initial = {
  trek: "",
  dates: "",
  group: "1",
  experience: "First trek",
  stay: "Teahouse",
  style: "Private trek",
  budget: "",
  requests: "",
  name: "",
  email: "",
};
export default function Plan() {
  const [step, go] = useState(0),
    [draft, set] = useState(initial),
    [notice, say] = useState("");
  const id = useQuery("trek"),
    reduce = useReducedMotion();
  const trip = draft.trek || byId(id)?.name || "Please recommend a trek";
  const summary = [
    "Trek inquiry for Maya Devi Trekking",
    trip,
    "Approximate dates: " + (draft.dates || "Flexible"),
    "Travelers: " + draft.group,
    "Experience: " + draft.experience,
    "Lodging: " + draft.stay,
    "Style: " + draft.style,
    "Budget per person (USD): " + (draft.budget || "Open"),
    "Other requests: " + (draft.requests || "None"),
    "Name: " + draft.name,
    "Email: " + draft.email,
  ].join("\n");
  function field(key: keyof typeof initial) {
    return {
      value: key === "trek" ? trip : draft[key],
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => {
        set({ ...draft, [key]: e.target.value });
        say("");
      },
    };
  }
  function options(key: keyof typeof initial, label: string, list: string[]) {
    return (
      <label>
        {label}
        <select {...field(key)}>
          {list.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    );
  }
  const panels = [
    <>
      {options("trek", "Destination", [
        "Please recommend a trek",
        ...treks.map((t) => t.name),
      ])}
      <a className="textlink" href={base + "finder/"}>
        Find a match first
      </a>
    </>,
    <label>
      Approximate dates or month (optional)
      <input {...field("dates")} placeholder="October, flexible by a week" />
    </label>,
    <label>
      Number of travelers
      <input type="number" min="1" required {...field("group")} />
    </label>,
    options("experience", "Experience", [
      "First trek",
      "Day hikes",
      "Multi-day treks",
      "High-altitude experience",
    ]),
    <>
      {options("stay", "Accommodation", [
        "Teahouse",
        "Comfort lodge where available",
        "Camping",
        "Flexible",
      ])}
      {options("style", "Travel style", [
        "Private trek",
        "Join a group",
        "Family journey",
        "Flexible",
      ])}
    </>,
    <>
      <label>
        Budget range per person in USD (optional)
        <input {...field("budget")} placeholder="Open to suggestions" />
      </label>
      <label>
        Additional requirements (optional)
        <textarea
          {...field("requests")}
          rows={3}
          placeholder="Pace, interests or dietary needs"
        />
      </label>
    </>,
    <>
      <label>
        Full name
        <input
          required
          autoComplete="name"
          pattern=".*\S.*"
          {...field("name")}
        />
      </label>
      <label>
        Email address
        <input required type="email" autoComplete="email" {...field("email")} />
      </label>
      <pre>{summary}</pre>
      <p>
        Nothing has been sent. Copy or download this summary and share it
        through the{" "}
        <a
          className="underline"
          href={company.website}
          target="_blank"
          rel="noreferrer"
        >
          official site
        </a>
        . Leaving this page clears your draft.
      </p>
    </>,
  ];
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < 6) {
      go(step + 1);
      return;
    }
    const action = (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
      "value",
    );
    if (action === "download") {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([summary], { type: "text/plain" }));
      a.download = "maya-devi-inquiry.txt";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      say("Download prepared. Nothing was sent.");
    } else {
      try {
        await navigator.clipboard.writeText(summary);
        say("Copied to your clipboard. Nothing was sent.");
      } catch {
        say("Please select and copy the summary above.");
      }
    }
  }
  return (
    <section className="wrap section max-w-3xl">
      <Label>Step {step + 1} of 7</Label>
      <progress value={step + 1} max={7} />
      <form className="plan" onSubmit={submit}>
        <motion.div
          key={step}
          initial={reduce ? false : { x: 10 }}
          animate={{ x: 0 }}
        >
          <h2>{steps[step]}</h2>
          {panels[step]}
        </motion.div>
        <div className="row">
          {step > 0 && (
            <button
              type="button"
              className="underline mr-auto"
              onClick={() => {
                go(step - 1);
                say("");
              }}
            >
              Back
            </button>
          )}
          {step === 6 ? (
            <>
              <button className="btn green" value="copy">
                <Copy size={17} />
                Copy inquiry
              </button>
              <button className="btn" value="download">
                <Download size={17} />
                Download
              </button>
            </>
          ) : (
            <button className="btn">
              Continue <ArrowRight size={18} />
            </button>
          )}
        </div>
        <p role="status">{notice}</p>
      </form>
    </section>
  );
}
