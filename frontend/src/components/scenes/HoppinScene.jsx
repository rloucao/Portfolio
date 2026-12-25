import { useRef, useState } from "react";
import { useLanguage } from "../../i18n/useLanguage";
import { fly, useScene } from "../../lib/scene";
import Project from "../ui/Project";
import Rabbit from "../ui/Rabbit";

// How far the message has got: "rest", "sent", "carried", "arrived", "done".
const STEPS = ["rest", "sent", "carried", "arrived", "done"];

/**
 * No signal anywhere. The visitor's own message hops from their phone to a stranger's, which can't read it, and on to a friend's.
 */
const HoppinScene = () => {
  const { t } = useLanguage();
  const s = t.scenes.messenger;
  const [draft, setDraft] = useState(null);
  const [sent, setSent] = useState(null);
  const [at, setAt] = useState("done");
  const [status, setStatus] = useState("");
  const stage = useRef(null);
  const rabbit = useRef(null);
  const you = useRef(null);
  const carrier = useRef(null);
  const friend = useRef(null);

  const hop = async (step) => {
    setAt("sent");
    if (!(await step(650))) return;
    await fly(rabbit.current, you.current, carrier.current, { lift: 90, ms: 1000 });
    if (!(await step(0))) return;
    setAt("carried");
    if (!(await step(1100))) return;
    await fly(rabbit.current, carrier.current, friend.current, { lift: 90, ms: 1000 });
    if (!(await step(0))) return;
    setAt("arrived");
    if (!(await step(1100))) return;
    setAt("done");
  };
  const run = useScene(stage, hop, { onReady: () => setAt("rest") });

  const send = async (e) => {
    e.preventDefault();
    const text = (draft ?? s.message).trim();
    setSent(text || null);
    setStatus("sending");
    await run(hop);
    setStatus("done");
  };

  const reached = (point) => STEPS.indexOf(at) >= STEPS.indexOf(point);
  const message = sent ?? s.message;

  return (
    <Project
      id="messenger"
      title={
        <span className="hoppin-name">
          <Rabbit />
          hoppin
        </span>
      }
      stage={
        <div className="hop-stage" ref={stage}>
          <div className="buoy buoy-you">
            <div className="device">
              <p className="device-top">
                <span>{s.friend}</span>
                <span className="no-signal">{s.noSignal}</span>
              </p>
              <p className="bubble in">{s.greeting}</p>
              <p className={`bubble out${reached("sent") ? "" : " is-off"}`} ref={you}>
                {message}
              </p>
              <p className={`receipt${reached("arrived") ? "" : " is-off"}`}>{s.delivered}</p>
              <p className={`bubble in${reached("done") ? "" : " is-off"}`}>{s.reply}</p>
            </div>
            <p className="buoy-label">{s.you}</p>
          </div>

          <div className="buoy buoy-carrier">
            <div className="device">
              <p className="device-top">
                <span className="no-signal">{s.noSignal}</span>
              </p>
              <div className={`sealed${reached("carried") ? "" : " is-off"}`} ref={carrier}>
                <svg viewBox="0 0 48 40" aria-hidden="true">
                  <rect x="2" y="2" width="44" height="36" rx="6" />
                  <path d="M4 7l20 15L44 7" />
                  <circle cx="24" cy="24" r="6" />
                </svg>
                <b>{s.sealed}</b>
                <span>{s.cantRead}</span>
              </div>
            </div>
            <p className="buoy-label">{s.nearby}</p>
          </div>

          <div className="buoy buoy-friend">
            <div className="device">
              <p className="device-top">
                <span>{s.from}</span>
                <span className="no-signal">{s.noSignal}</span>
              </p>
              <p className="bubble out">{s.greeting}</p>
              <p className={`bubble in${reached("arrived") ? "" : " is-off"}`} ref={friend}>
                {message}
              </p>
              <p className={`bubble out${reached("done") ? "" : " is-off"}`}>{s.reply}</p>
            </div>
            <p className="buoy-label">{s.friend}</p>
          </div>

          <span className="token rabbit" ref={rabbit} aria-hidden="true">
            <Rabbit />
          </span>
        </div>
      }
    >
      <form className="composer" onSubmit={send}>
        <label htmlFor="hop-message">{s.label}</label>
        <div>
          <input
            id="hop-message"
            type="text"
            maxLength={40}
            autoComplete="off"
            enterKeyHint="send"
            value={draft ?? s.message}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="btn">
            {s.send}
          </button>
        </div>
      </form>
      <p className="vh" role="status">
        {s.status[status]}
      </p>
    </Project>
  );
};

export default HoppinScene;
