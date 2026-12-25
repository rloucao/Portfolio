import { useEffect, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { useLanguage } from "../../i18n/useLanguage";
import { LINKS } from "../../content/projects";
import "../../styles/contact.css";

const EMPTY_FORM = { name: "", email: "", message: "" };

// Local time in Lisbon, so visitors elsewhere know when a reply is likely.
// Empty in the delivered HTML: only the browser knows what time it is.
const useLisbonTime = () => {
  const [time, setTime] = useState("");
  useEffect(() => {
    const read = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Europe/Lisbon",
        }).format(new Date()),
      );
    read();
    const id = setInterval(read, 15_000);
    return () => clearInterval(id);
  }, []);
  return time;
};

// Cloudflare's check is a heavy third-party script that makes scrolling
// stutter while it starts. So it waits until the form is close and the page
// has stopped moving, or until someone starts using the form.
const useNeeded = (ref) => {
  const [needed, setNeeded] = useState(false);
  useEffect(() => {
    if (needed) return;
    const form = ref.current;
    const load = () => setNeeded(true);
    let near = false;
    let timer = 0;
    const waitForRest = () => {
      clearTimeout(timer);
      if (near) timer = setTimeout(load, 350);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        waitForRest();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(form);
    form.addEventListener("focusin", load);
    window.addEventListener("scroll", waitForRest, { passive: true });
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      form.removeEventListener("focusin", load);
      window.removeEventListener("scroll", waitForRest);
    };
  }, [ref, needed]);
  return needed;
};

const Contact = () => {
  const { t, lang } = useLanguage();
  const copy = t.contact;
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [captchaToken, setCaptchaToken] = useState(null);
  // An ad blocker or a bad connection can keep the check from ever appearing.
  const [checkFailed, setCheckFailed] = useState(false);
  // Holds a key into the copy (e.g. "sent"), not the text itself, so the
  // message follows a language switch.
  const [status, setStatus] = useState({ key: "", type: "" });
  const [sending, setSending] = useState(false);
  const turnstileRef = useRef(null);
  const formRef = useRef(null);
  const needed = useNeeded(formRef);
  const time = useLisbonTime();

  const onCheckPassed = (token) => {
    setCaptchaToken(token);
    setCheckFailed(false);
  };

  const onCheckFailed = () => {
    setCaptchaToken(null);
    setCheckFailed(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    if (!captchaToken) {
      setStatus({ key: checkFailed ? "blocked" : "verify", type: "error" });
      return;
    }

    setSending(true);
    setStatus({ key: "sending", type: "info" });

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, token: captchaToken }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      setStatus({ key: "sent", type: "success" });
      setFormData(EMPTY_FORM);
    } catch {
      setStatus({ key: "failed", type: "error" });
    } finally {
      turnstileRef.current?.reset();
      setCaptchaToken(null);
      setSending(false);
    }
  };

  const field = (name, props = {}) => {
    const Field = name === "message" ? "textarea" : "input";
    return (
      <p className="field">
        <label htmlFor={name}>{copy[name]}</label>
        <Field
          id={name}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={copy[`${name}Ph`]}
          required
          {...props}
        />
      </p>
    );
  };

  return (
    <section id="contact" className="contact">
      <div className="wrap contact-grid">
        <div>
          <h2>{copy.title}</h2>
          <p className="lede">{copy.lede}</p>
          <p>
            <a className="contact-email" href={`mailto:${LINKS.email}`}>
              {LINKS.email}
            </a>
          </p>
          <p className="contact-for">{copy.business}</p>
          <p className="contact-for">{copy.teams}</p>
          <p className="contact-where">
            {t.status}. {copy.location}
            {time && `, ${copy.timeNow.replace("{time}", time)}`}
          </p>
          <ul className="contact-links">
            <li>
              <a className="link" href={LINKS.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a className="link" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a className="link" href={LINKS.strava} target="_blank" rel="noopener noreferrer">
                Strava
              </a>
            </li>
          </ul>
        </div>

        <form className="contact-form" onSubmit={handleSubmit} ref={formRef}>
          {field("name", { type: "text", autoComplete: "name", maxLength: 100 })}
          {field("email", { type: "email", autoComplete: "email", maxLength: 254 })}
          {field("message", { rows: 6, maxLength: 5000 })}
          <div className="contact-check">
            {needed && (
              <Turnstile
                ref={turnstileRef}
                siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                options={{ theme: "light", language: lang === "pt" ? "pt" : "en" }}
                scriptOptions={{ onError: onCheckFailed }}
                onSuccess={onCheckPassed}
                onExpire={() => setCaptchaToken(null)}
                onError={onCheckFailed}
              />
            )}
          </div>
          <button type="submit" className="btn" aria-disabled={sending}>
            {sending ? copy.sending : copy.send}
          </button>
          <p className={`form-status ${status.type}`} role="status">
            {status.key && copy[status.key]}
          </p>
        </form>
      </div>
    </section>
  );
};

export default Contact;
