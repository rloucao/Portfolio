import { useRef, useState } from "react";
import { HTML_LANG, useLanguage } from "../../i18n/useLanguage";
import { MUSEUM_LINES } from "../../content/projects";
import { useScene } from "../../lib/scene";
import Project from "../ui/Project";
import garden from "../../assets/places/garden-1200.webp";
import gardenSmall from "../../assets/places/garden-800.webp";

const NAMES = { pt: "Português", en: "English", de: "Deutsch", it: "Italiano" };
const CODES = Object.keys(MUSEUM_LINES);

/** The museum's garden, saying the same three things in each of its languages. */
const GardenScene = () => {
  const { t, lang } = useLanguage();
  const s = t.scenes.mbd;
  const [picked, setPicked] = useState(null);
  const stage = useRef(null);
  const on = picked ?? lang;

  // Each language once, ending on the one the visitor is reading.
  const run = useScene(stage, async (step) => {
    for (const code of [...CODES.filter((c) => c !== lang), null]) {
      if (!(await step(1500))) return;
      setPicked(code);
    }
  });

  return (
    <Project
      id="mbd"
      stage={
        <div className="garden" ref={stage}>
          <img
            className="photo"
            src={garden}
            srcSet={`${gardenSmall} 800w, ${garden} 1200w`}
            sizes="(max-width: 899px) 100vw, 60vw"
            alt={s.photoAlt}
            width="1200"
            height="1600"
            loading="lazy"
            decoding="async"
          />
          <div className="garden-sign" aria-live={picked ? "polite" : "off"}>
            {CODES.map((code) => (
              <ul key={code} lang={code} className={on === code ? "is-on" : ""} aria-hidden={on !== code}>
                {[1, 0, 2].map((i) => (
                  <li key={i}>{MUSEUM_LINES[code][i]}</li>
                ))}
              </ul>
            ))}
          </div>
          <div className="garden-langs" role="group" aria-label={s.lights}>
            {CODES.map((code) => (
              <button
                key={code}
                type="button"
                lang={HTML_LANG[code] ?? code}
                aria-pressed={on === code}
                onClick={() => run(async () => setPicked(code))}
              >
                {NAMES[code]}
              </button>
            ))}
          </div>
        </div>
      }
    />
  );
};

export default GardenScene;
