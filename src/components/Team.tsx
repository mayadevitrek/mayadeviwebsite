import { base } from "./common";

const people = [
  ["managing", "Maya Devi Upreti", "Managing Director"],
  ["group", "Kumar Karakheti", "Group Leader & Lead Guide"],
  ["guide", "Shambhu Prasad Upreti", "Guide"],
];

export function Team() {
  return (
    <section className="teamProfiles" aria-label="Our team">
      <h2>Meet Our Team</h2>
      <div className="teamGrid">
        {people.map(([id, name, role]) => (
          <article key={id}>
            <img loading="lazy" src={base + "images/team/" + id + ".webp"} alt={name} />
            <h3 translate="no">{name}</h3>
            <span>{role}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
