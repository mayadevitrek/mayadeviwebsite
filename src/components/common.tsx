import {
  useEffect,
  useState,
  useRef,
  type RefObject,
  type ReactNode,
} from "react";
import { ArrowUpRight } from "lucide-react";
import { gallery } from "../data/content";
export const base = import.meta.env.BASE_URL;
export const img = (id: string) => base + "images/" + id + ".webp";
export const storyImage = (id: string) =>
  img(
    ["dawn", "hero", "gokyo-wide", "annapurna-wide"].includes(id)
      ? id
      : "stories/" + id,
  );
const mobileImages = new Set([
  "annapurna-wide",
  "gokyo-wide",
  "everest",
  "annapurna",
  "manaslu",
  "langtang",
  "mustang",
  "gokyo",
]);
// Native lazy loading can fetch several screens ahead, including hidden slides.
export function useViewed(
  ref: RefObject<HTMLElement | null>,
  priority = false,
) {
  const [viewed, setViewed] = useState(false);
  useEffect(() => {
    if (priority || viewed || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setViewed(true);
      }
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, priority, viewed]);
  return priority || viewed;
}

export function Picture({
  id,
  priority = false,
  tallCrop = false,
  story = false,
  alt = gallery[id],
}: {
  id: string;
  priority?: boolean;
  tallCrop?: boolean;
  story?: boolean;
  alt?: string;
}) {
  const ref = useRef<HTMLPictureElement>(null);
  const viewed = useViewed(ref, priority);
  if (!viewed)
    return (
      <picture ref={ref}>
        <noscript>
          <img
            src={story ? storyImage(id) : img(id)}
            loading="lazy"
            alt={alt}
          />
        </noscript>
      </picture>
    );
  if (story)
    return (
      <picture>
        <img src={storyImage(id)} alt={alt} decoding="async" />
      </picture>
    );
  return (
    <picture>
      {id === "dawn" && (
        <>
          <source
            media="(max-width:760px) and (orientation:portrait)"
            type="image/avif"
            srcSet={base + "images/mobile/dawn-portrait.avif"}
          />
          <source
            media="(max-width:760px) and (orientation:portrait)"
            srcSet={img("dawn-portrait")}
          />
        </>
      )}
      {mobileImages.has(id) && !tallCrop && (
        <source
          media="(max-width:760px)"
          type="image/avif"
          srcSet={base + "images/mobile/" + id + ".avif"}
        />
      )}
      {id === "hero" && (
        <>
          <source
            media="(max-width: 740px)"
            type="image/avif"
            srcSet={base + "images/hero-small.avif"}
          />
          <source media="(max-width: 740px)" srcSet={img("hero-small")} />
        </>
      )}
      {gallery[id] && (
        <source type="image/avif" srcSet={base + "images/" + id + ".avif"} />
      )}
      <img
        src={img(id)}
        alt={alt}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
      />
    </picture>
  );
}
export function Action({
  to,
  children,
  style = "",
}: {
  to: string;
  children: ReactNode;
  style?: string;
}) {
  return (
    <a href={base + to} className={"btn " + style}>
      {children}
      <ArrowUpRight size={19} />
    </a>
  );
}
export function Label({ children }: { children: ReactNode }) {
  return <div className="label">{children}</div>;
}
export function useList(key: string) {
  const [items, set] = useState<string[]>([]);
  useEffect(() => {
    function read() {
      try {
        const list = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(list)) set(list);
      } catch {
        /* private storage */
      }
    }
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, [key]);
  function toggle(id: string) {
    const next = items.includes(id)
      ? items.filter((i) => i !== id)
      : [...items, id];
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event("storage"));
    } catch {
      /* keep state in memory */
    }
    set(next);
  }
  return { items, toggle };
}
export function useQuery(key: string) {
  const [val, set] = useState("");
  useEffect(
    () => set(new URLSearchParams(location.search).get(key) || ""),
    [key],
  );
  return val;
}
export function Accordion({ rows }: { rows: [string, string][] }) {
  return (
    <div className="accordion">
      {rows.map(([q, a]) => (
        <details key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
