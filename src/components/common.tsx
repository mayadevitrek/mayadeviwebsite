import {
  useEffect,
  useState,
  useRef,
  type RefObject,
  type ReactNode,
} from "react";
import { ArrowUpRight } from "lucide-react";
import { photoPath } from "../data/trailPhotos";
import { photoCaption } from "../data/content";
export const base = import.meta.env.BASE_URL;
export const img = (id: string) => base + "images/" + photoPath(id) + ".webp";
export const storyImage = img;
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
  alt = photoCaption(id),
}: {
  id: string;
  priority?: boolean;
  tallCrop?: boolean;
  alt?: string;
}) {
  const ref = useRef<HTMLPictureElement>(null);
  const viewed = useViewed(ref, priority);
  if (!viewed)
    return (
      <picture ref={ref}>
        <noscript>
          <img
            src={img(id)}
            loading="lazy"
            alt={alt}
          />
        </noscript>
      </picture>
    );
  const path = photoPath(id);
  const responsive = /^(trails|mustang)\//.test(path) && !path.endsWith("-small");
  return (
    <picture>
      <img
        src={img(id)}
        srcSet={responsive ? img(path + "-small") + " 640w, " + img(path) + " 1500w" : undefined}
        sizes={responsive ? (priority || tallCrop ? "100vw" : "(max-width: 760px) 100vw, 60vw") : undefined}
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
