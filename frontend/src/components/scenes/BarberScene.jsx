import { useRef, useState } from "react";
import { useLanguage } from "../../i18n/useLanguage";
import { fly, useScene } from "../../lib/scene";
import Project from "../ui/Project";
import salon from "../../assets/places/salon-2400.webp";
import salonMedium from "../../assets/places/salon-1400.webp";
import salonSmall from "../../assets/places/salon-900.webp";

const TIMES = ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"];

// What's already in the day. `rows` counts half hours, as the services do.
const BOOKED = [
  { time: "13:00", rows: 2, service: "both" },
  { time: "15:30", rows: 1, service: "beard" },
  { time: "16:00", rows: 1, service: "child" },
];

const taken = (time) =>
  BOOKED.some(({ time: start, rows }) => {
    const i = TIMES.indexOf(time) - TIMES.indexOf(start);
    return i >= 0 && i < rows;
  });

/**
 * A slot picked on the customer's phone lands
 * in the barbershop's own schedule.
 */
const BarberScene = () => {
  const { t } = useLanguage();
  const s = t.scenes.b130;
  const [slot, setSlot] = useState("14:30");
  const [booking, setBooking] = useState("done"); // "open", "sent" or "done"
  const [announce, setAnnounce] = useState(false);
  const stage = useRef(null);
  const token = useRef(null);
  const grid = useRef(null);
  const agenda = useRef(null);

  const book = (time) => async (step) => {
    setSlot(time);
    if (!(await step(500))) return;
    setBooking("sent");
    await fly(
      token.current,
      grid.current.querySelector(`[data-time="${time}"]`),
      agenda.current.querySelector(`[data-time="${time}"]`),
      { lift: 70, ms: 950 },
    );
    if (!(await step(0))) return;
    setBooking("done");
  };

  const run = useScene(
    stage,
    async (step) => {
      if (!(await step(500))) return;
      await book("14:30")(step);
    },
    {
      onReady: () => {
        setBooking("open");
        setSlot(null);
      },
    },
  );

  const submit = (e) => {
    e.preventDefault();
    if (booking === "done") {
      run(async () => {
        setBooking("open");
        setSlot(null);
      });
      setAnnounce(false);
    } else if (slot) {
      setAnnounce(true);
      run(book(slot));
    }
  };

  return (
    <Project
      id="b130"
      stage={
        <div className="barber" ref={stage}>
          <img
            className="photo"
            src={salon}
            srcSet={`${salonSmall} 900w, ${salonMedium} 1400w, ${salon} 2400w`}
            sizes="(max-width: 899px) 130vw, 80vw"
            alt={s.photoAlt}
            width="2400"
            height="1800"
            loading="lazy"
            decoding="async"
          />
          <form className="booking" onSubmit={submit}>
            <fieldset disabled={booking !== "open"}>
              <legend>{booking === "done" ? s.booked : s.pick}</legend>
              <p className="booking-service">
                {s.service} <span>30 min · 12€</span>
              </p>
              <div className="booking-grid" ref={grid}>
                {TIMES.map((time) => (
                  <label key={time} data-time={time}>
                    <input
                      type="radio"
                      name="slot"
                      value={time}
                      checked={slot === time}
                      disabled={taken(time)}
                      onChange={() => setSlot(time)}
                    />
                    <span>
                      {time}
                      {taken(time) && <span className="vh"> {s.taken}</span>}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" aria-disabled={!slot || booking === "sent"}>
              {booking === "done" ? s.again : s.book}
            </button>
          </form>

          <span className="token slot-token" ref={token} aria-hidden="true">
            {slot}
          </span>
          <div className="agenda" ref={agenda}>
            <p className="agenda-top">
              <b>{s.today}</b>
              <span className="live">{s.live}</span>
            </p>
            <ul>
              {TIMES.map((time, i) => (
                <li
                  key={time}
                  className="agenda-hour"
                  style={{ "--row": i + 1 }}
                  data-time={time}
                  aria-hidden="true"
                >
                  {time}
                </li>
              ))}
              {BOOKED.map(({ time, rows, service }) => (
                <li
                  key={time}
                  className="agenda-slot"
                  style={{ "--row": TIMES.indexOf(time) + 1, "--rows": rows }}
                >
                  <span className="vh">{time} </span>
                  {s.services[service]}
                </li>
              ))}
              {slot && booking === "done" && (
                <li
                  className="agenda-slot is-yours"
                  style={{ "--row": TIMES.indexOf(slot) + 1, "--rows": 1 }}
                >
                  <span className="vh">{slot} </span>
                  {s.yours}
                </li>
              )}
            </ul>
          </div>
          <p className="vh" role="status">
            {announce && booking === "done" ? s.status.replace("{time}", slot) : ""}
          </p>
        </div>
      }
    />
  );
};

export default BarberScene;
