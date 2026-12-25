import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useLanguage } from "../../i18n/useLanguage";
import { MUSEUM_LINES, PROJECTS } from "../../content/projects";
import { useAmbient } from "../../lib/ambient";
import { price } from "../../lib/price";
import MotionToggle from "../ui/MotionToggle";
import Rabbit from "../ui/Rabbit";
import salon from "../../assets/places/salon-2400.webp";
import salonMedium from "../../assets/places/salon-1400.webp";
import salonSmall from "../../assets/places/salon-900.webp";
import beach from "../../assets/places/beach-1896.webp";
import beachSmall from "../../assets/places/beach-1200.webp";
import table from "../../assets/places/table-2048.webp";
import tableSmall from "../../assets/places/table-1200.webp";
import "../../styles/hero.css";

const PHOTOS = {
  b130: [
    [salon, 2400],
    [salonMedium, 1400],
    [salonSmall, 900],
  ],
  gda: [
    [beach, 1896],
    [beachSmall, 1200],
  ],
  mbd: [
    [table, 2048],
    [tableSmall, 1200],
  ],
};
const FIRST = PROJECTS[0].id;

/** The one thing from each product that lies on its photo. */
const Piece = ({ id }) => {
  const { t, lang } = useLanguage();
  const { landed } = t.hero;
  const s = t.scenes[id];

  if (id === "b130")
    return (
      <>
        <b className="piece-title">{s.booked}</b>
        <span className="piece-row">
          {s.service} <b>14:30</b>
        </span>
        <span className="piece-row">
          30 min <b>12€</b>
        </span>
        <span className="piece-landed">{landed.b130}</span>
      </>
    );
  if (id === "gda")
    return (
      <>
        <b className="piece-title">{s.sunbed} 12</b>
        {s.items.map(({ id: item, name, price: p }, i) => (
          <span className="piece-row" key={item}>
            {2 - i} × {name} <b>{price(p * (2 - i), lang)}</b>
          </span>
        ))}
        <span className="piece-landed">{landed.gda}</span>
      </>
    );
  if (id === "mbd")
    return (
      <>
        <b className="piece-title">{MUSEUM_LINES[lang][1]}</b>
        <span className="piece-langs">
          {Object.keys(MUSEUM_LINES).map((code) => (
            <span key={code} className={code === lang ? "is-on" : undefined}>
              {code.toUpperCase()}
            </span>
          ))}
        </span>
      </>
    );
  return (
    <>
      <b className="piece-title">{s.noSignal}</b>
      <span className="bubble in">{s.greeting}</span>
      <span className="bubble out">{s.message}</span>
      <span className="piece-landed">{s.delivered}</span>
    </>
  );
};

Piece.propTypes = { id: PropTypes.string.isRequired };

/**
 * One real place at a time. The route runs along the foot of the photo with a
 * stop for each project; the dot rides it once, changing the photo as it goes,
 * and then leaves the choice to the visitor.
 */
const Hero = () => {
  const { t } = useLanguage();
  const [at, setAt] = useState(FIRST);
  // "still" until the other photos are in, then "riding" for one lap.
  const [ride, setRide] = useState("still");
  const [ready, setReady] = useState(false);
  const photo = useRef(null);
  useAmbient(photo);

  // The first photo gets the connection to itself; the others follow.
  useEffect(() => {
    const load = () => {
      setReady(true);
      setRide((r) => (r === "still" ? "riding" : r));
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, []);

  const onArrive = () => {
    const next = PROJECTS[PROJECTS.findIndex((p) => p.id === at) + 1];
    if (!next) setRide("done");
    setAt(next?.id ?? FIRST);
  };

  const choose = (id) => {
    setReady(true);
    setRide("done");
    setAt(id);
  };

  const alts = {
    b130: t.scenes.b130.photoAlt,
    gda: t.scenes.gda.photoAlt,
    mbd: t.scenes.mbd.tableAlt,
  };

  return (
    <section id="top" className="hero">
      {/* The state sits in data attributes: useAmbient owns the class list here. */}
      <div className="hero-photo" data-at={at} data-ride={ride} ref={photo}>
        {PROJECTS.map(({ id, title }) => (
          <div key={id} className={`place place-${id}${at === id ? " is-on" : ""}`} aria-hidden={at !== id}>
            {PHOTOS[id] && (id === FIRST || ready) && (
              <img
                src={PHOTOS[id][0][0]}
                srcSet={PHOTOS[id].map(([src, w]) => `${src} ${w}w`).join(", ")}
                sizes="(max-width: 899px) 140vw, 100vw"
                alt={alts[id]}
                // eslint-disable-next-line react/no-unknown-property -- React 18 only passes on the lowercase name
                fetchpriority={id === FIRST ? "high" : "low"}
                decoding="async"
              />
            )}
            {id === "messenger" && <Rabbit className="place-mark" />}
            <a href={`#${id}`} className={`piece piece-${id}`}>
              <Piece id={id} />
              <span className="vh">
                {title}: {t.hero.open}
              </span>
            </a>
          </div>
        ))}

        <div className="stops" role="group" aria-label={t.hero.choose}>
          {PROJECTS.map(({ id, title, line }) => (
            <button key={id} type="button" className="stop" aria-pressed={at === id} onClick={() => choose(id)}>
              <span className={`line line-${line}`} aria-hidden="true">
                <span className="dot" onAnimationEnd={onArrive} />
              </span>
              <span className="stop-name">{title}</span>
            </button>
          ))}
        </div>
        <MotionToggle />
      </div>

      <div className="wrap hero-words">
        <h1>{t.hero.title}</h1>
        <div>
          <p>{t.hero.lede}</p>
          <p className="hero-out">
            <a href="#contact" className="btn">
              {t.hero.primary}
            </a>
            <a href="#work" className="link">
              {t.hero.secondary}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
