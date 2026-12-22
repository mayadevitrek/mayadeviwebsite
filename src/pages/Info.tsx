import {
  guides,
  posts,
  team,
  stories,
  departures,
  company,
} from "../data/content";
import { TrailStory } from "../components/TrailStory";
import { treks } from "../data/treks";
import { End } from "../components/Layout";
import { Contact, Gallery, Packing, Seasons } from "../components/Extras";
import { Action, Accordion, Label, Picture } from "../components/common";
export default function Info({ path }: { path: string }) {
  const article = posts[path.split("/")[1]];
  let body;
  if (path === "about") {
    body = (
      <div className="split story aboutStory">
        <div>
          <h2>
            What kind of day would you like <em>on the trail?</em>
          </h2>
          <p>{guides.about[0][1]}</p>
          <p>{guides.about[1][1]}</p>
          <div className="row">
            <Action to="team/">Meet Our Team</Action>
            <Action to="stories/" style="green">
              Traveler Stories
            </Action>
          </div>
        </div>
        <Picture id="caravan" />
      </div>
    );
  } else if (guides[path])
    body = (
      <>
        <Accordion rows={guides[path]} />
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
  else if (article) {
    const khumbu = path.endsWith("two-khumbu-trails");
    body = (
      <>
        {article.paragraphs.map((p, i) => (
          <div className="articlePart" key={p}>
            <p>{p}</p>
            {i === 0 && <Picture id={khumbu ? "gokyo-wide" : "dal-bhat"} />}
          </div>
        ))}
        {khumbu ? (
          <Action to="compare/?trips=everest,gokyo">
            Compare the two trails
          </Action>
        ) : (
          <Action to="essentials/">What to pack</Action>
        )}
      </>
    );
  } else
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
            <p>Individual guide profiles are awaiting verification.</p>
            <Contact team />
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
              Explore six illustrated journeys through Nepal. These sample
              itineraries use AI-generated landscapes.
            </p>
            <div className="cards">
              {treks.map((t) => (
                <article key={t.id}>
                  <Picture story id={t.id} />
                  <h2 className="storyTitle">{t.name}</h2>
                  <p className="storyMeta">
                    {t.stages.length} days · {t.region}
                  </p>
                  <TrailStory trek={t} />
                </article>
              ))}
            </div>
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
          (!["gallery", "blog", "contact", "team", "about", "stories"].includes(
            path,
          )
            ? "max-w-3xl"
            : "")
        }
      >
        <Label>
          <h2 className="smalltitle">
            {article ? "Trail journal" : "Maya Devi Trekking"}
          </h2>
        </Label>
        {body}
      </section>
      {!["404", "privacy", "terms", "contact"].includes(path) && <End />}
    </>
  );
}
