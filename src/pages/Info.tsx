import {
  guides,
  posts,
  team,
  stories,
  departures,
  company,
} from "../data/content";
import { End } from "../components/Layout";
import { Contact, Gallery, Packing, Seasons } from "../components/Extras";
import { Action, Accordion, Label, Picture } from "../components/common";
export default function Info({ path }: { path: string }) {
  const article = posts[path.split("/")[1]];
  let body;
  if (guides[path])
    body = (
      <>
        <Accordion rows={guides[path]} />
        {path === "about" && (
          <div className="row">
            <Action to="team/">Meet Our Team</Action>
            <Action to="stories/" style="green">
              Traveler Stories
            </Action>
          </div>
        )}
        {path === "essentials" && <Packing />}
        {path === "guide" && (
          <>
            <Seasons />
            <div className="row mt-10">
              <Action to="essentials/">Packing Checklist</Action>
              <Action style="green" to="safety/">
                Safety & Preparation
              </Action>
            </div>
          </>
        )}
        {["guide", "safety"].includes(path) && (
          <p className="note">
            Verify guidance before departure with{" "}
            <a href="https://www.immigration.gov.np/" className="underline">
              Nepal Immigration
            </a>
            , the{" "}
            <a href="https://ntb.gov.np/" className="underline">
              Nepal Tourism Board
            </a>{" "}
            and a travel medicine professional.
          </p>
        )}
      </>
    );
  else if (article) body = article.paragraphs.map((p) => <p key={p}>{p}</p>);
  else
    switch (path) {
      case "gallery":
        body = (
          <>
            <Gallery />
            <p>
              Expedition photos and video await permission from their creators.
            </p>
          </>
        );
        break;
      case "blog":
        body = (
          <div className="duo">
            {Object.entries(posts).map(([id, p]) => (
              <article key={id}>
                <Picture id={p.image} />
                <h3 className="my-6">{p.title}</h3>
                <Action to={"blog/" + id + "/"}>Read article</Action>
              </article>
            ))}
          </div>
        );
        break;
      case "team":
        body = team.length ? (
          team.map((m) => (
            <div key={m.name}>
              <h3>{m.name}</h3>
              <p>{m.bio}</p>
            </div>
          ))
        ) : (
          <>
            <p>
              Team profiles are pending verification. Ask who would lead your
              trek, which languages they speak and what training they have for
              your route.
            </p>
            <Contact />
          </>
        );
        break;
      case "contact":
        body = (
          <>
            <Contact />
            {company.email && (
              <a href={"mailto:" + company.email}>{company.email}</a>
            )}
            {company.whatsapp && (
              <a href={"https://wa.me/" + company.whatsapp}>WhatsApp</a>
            )}
          </>
        );
        break;
      case "stories":
        body = stories.length ? (
          stories.map((s) => (
            <article key={s.name}>
              {s.photo && <img src={s.photo} alt={s.name} />}
              <blockquote>{s.review}</blockquote>
              {s.name} · {s.country} · {s.trek}
              {s.video && <a href={s.video}>Watch video</a>}
            </article>
          ))
        ) : (
          <>
            <p>
              No verified traveler stories have been published in this preview.
              Read our field notes on trekking in Nepal.
            </p>
            <Action to="blog/">Trail Journal</Action>
          </>
        );
        break;
      case "past":
        body = (
          <>
            <p>
              Past expedition records are awaiting confirmation. Explore a
              sample journey day by day.
            </p>
            <Action to="expedition/">Virtual Expedition</Action>
          </>
        );
        break;
      case "upcoming":
        body = (
          <>
            {departures.length ? (
              departures.map((d) => (
                <p key={d.trek + d.date}>
                  {d.trek} · {d.date}
                </p>
              ))
            ) : (
              <p>
                No confirmed departure dates are listed. Explore a typical
                season and include your preferred dates in an inquiry.
              </p>
            )}
            <Seasons />
          </>
        );
        break;
      default:
        body = (
          <>
            <h2>That page couldn’t be found.</h2>
            <p>Return to the start or choose another trek.</p>
            <Action to="">Return Home</Action>
          </>
        );
    }
  return (
    <>
      <section
        className={
          "wrap section info " +
          (!["gallery", "blog"].includes(path) ? "max-w-3xl" : "")
        }
      >
        <Label>{article ? "Trail journal" : "Maya Devi Trekking"}</Label>
        {body}
      </section>
      {!["404", "privacy", "terms", "contact"].includes(path) && <End />}
    </>
  );
}
