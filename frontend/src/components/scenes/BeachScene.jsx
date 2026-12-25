import { useRef, useState } from "react";
import { useLanguage } from "../../i18n/useLanguage";
import { fly, useScene } from "../../lib/scene";
import { price } from "../../lib/price";
import Project from "../ui/Project";
import beach from "../../assets/places/beach-1896.webp";
import beachSmall from "../../assets/places/beach-1200.webp";

const EMPTY = { prawns: 0, chourico: 0 };
const EXAMPLE = { prawns: 2, chourico: 1 };

/**
 * The visitor orders from a sunbed; the ticket reaches the staff, who
 * can close it, and the phone on the sand hears about that too.
 */
const BeachScene = () => {
  const { t, lang } = useLanguage();
  const s = t.scenes.gda;
  const [basket, setBasket] = useState(EXAMPLE);
  const [order, setOrder] = useState(EXAMPLE);
  const [at, setAt] = useState("placed"); // "menu", "sent", "placed" or "completed"
  const [status, setStatus] = useState("");
  const stage = useRef(null);
  const token = useRef(null);
  const button = useRef(null);
  const desk = useRef(null);

  const total = (items) => s.items.reduce((sum, { id, price: p }) => sum + p * items[id], 0);
  const change = (id, by) =>
    setBasket((prev) => ({ ...prev, [id]: Math.min(9, Math.max(0, prev[id] + by)) }));

  const place = (items) => async (step) => {
    setAt("sent");
    await fly(token.current, button.current, desk.current, { lift: 80, ms: 1100 });
    if (!(await step(0))) return false;
    setOrder(items);
    setAt("placed");
    return true;
  };

  const run = useScene(
    stage,
    async (step) => {
      const taps = [
        { prawns: 1, chourico: 0 },
        { prawns: 2, chourico: 0 },
        { prawns: 2, chourico: 1 },
      ];
      for (const next of taps) {
        if (!(await step(480))) return;
        setBasket(next);
      }
      if (!(await step(700))) return;
      await place(EXAMPLE)(step);
    },
    {
      onReady: () => {
        setAt("menu");
        setBasket(EMPTY);
      },
    },
  );

  const editing = at === "menu";
  const onConfirm = async () => {
    if (at === "sent") return;
    if (!editing) {
      run(async () => {
        setAt("menu");
        setBasket(EMPTY);
      });
      setStatus("");
      return;
    }
    if (total(basket) === 0) return;
    if (await run(place(basket))) setStatus(s.status);
  };

  const shown = at === "placed" || at === "completed";

  return (
    <Project
      id="gda"
      stage={
        <div className="beach" ref={stage}>
          <img
            className="photo"
            src={beach}
            srcSet={`${beachSmall} 1200w, ${beach} 1896w`}
            sizes="(max-width: 899px) 180vw, 95vw"
            alt={s.photoAlt}
            width="1896"
            height="1192"
            loading="lazy"
            decoding="async"
          />
          <div className="order">
            <p className="order-top">
              {s.sunbed} <b>12</b>
            </p>
            <ul>
              {s.items.map(({ id, name, note, price: p }) => (
                <li key={id}>
                  <div>
                    <b>{name}</b>
                    {note && <span>{note}</span>}
                    <span>{price(p, lang)}</span>
                  </div>
                  <div className="stepper">
                    <button
                      type="button"
                      aria-label={`${s.remove}: ${name}`}
                      disabled={!editing || basket[id] === 0}
                      onClick={() => change(id, -1)}
                    >
                      −
                    </button>
                    <output>{basket[id]}</output>
                    <button
                      type="button"
                      aria-label={`${s.add}: ${name}`}
                      disabled={!editing || basket[id] === 9}
                      onClick={() => change(id, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="order-total">
              {s.total} <b>{price(total(basket), lang)}</b>
            </p>
            {/* Always there, so the card doesn't grow and push the page down. */}
            <p className="order-placed">
              {shown && <span>{at === "completed" ? s.completed : s.placed}</span>}
            </p>
            <button
              ref={button}
              type="button"
              className="order-confirm"
              aria-disabled={at === "sent" || (editing && total(basket) === 0)}
              onClick={onConfirm}
            >
              {shown ? s.again : s.confirm}
            </button>
          </div>

          <div className="desk" ref={desk}>
            <p className="desk-top">{s.orders}</p>
            {shown ? (
              <div className="desk-ticket">
                <p className="desk-meta">
                  <b>#12</b> {s.now}
                </p>
                <ul>
                  {s.items
                    .filter(({ id }) => order[id] > 0)
                    .map(({ id, name, price: p }) => (
                      <li key={id}>
                        <b>{name}</b>
                        <span>
                          x{order[id]} · {price(p * order[id], lang)}
                        </span>
                      </li>
                    ))}
                </ul>
                <p className="order-total">
                  {s.total} <b>{price(total(order), lang)}</b>
                </p>
                <button
                  type="button"
                  className={`desk-complete${at === "completed" ? " is-done" : ""}`}
                  aria-disabled={at === "completed"}
                  onClick={() => {
                    if (at !== "placed") return;
                    setAt("completed");
                    setStatus(s.statusDone);
                  }}
                >
                  {at === "completed" ? s.completed : s.complete}
                </button>
              </div>
            ) : (
              <p className="desk-empty">{s.waiting}</p>
            )}
          </div>

          <span className="token order-token" ref={token} aria-hidden="true">
            #12
          </span>
          <p className="vh" role="status">
            {status}
          </p>
        </div>
      }
    />
  );
};

export default BeachScene;
