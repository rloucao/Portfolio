import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../i18n/useLanguage";
import { LINKS } from "../../content/projects";
import LanguageSwitch from "../ui/LanguageSwitch";
import "../../styles/nav.css";

const LINKED = ["work", "about", "process"];

const Nav = () => {
  const { t } = useLanguage();
  const [current, setCurrent] = useState(null);
  const menuRef = useRef(null);

  // The current section is whichever one crosses the middle of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) =>
          setCurrent((prev) => (isIntersecting ? target.id : prev === target.id ? null : prev)),
        ),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    LINKED.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  const links = LINKED.map((id) => (
    <li key={id}>
      <a href={`#${id}`} aria-current={current === id ? "location" : undefined}>
        {t.nav[id]}
      </a>
    </li>
  ));

  // The menu is a real <dialog>: the browser keeps focus inside, closes it on
  // Escape and hands focus back to the button.
  const closeMenu = () => menuRef.current?.close();

  return (
    <header className="nav">
      <a href="#work" className="btn skip">
        {t.skip}
      </a>
      <div className="wrap nav-inner">
        <a href="#top" className="nav-name">
          Rodrigo Loução
        </a>
        <nav className="nav-links" aria-label={t.nav.label}>
          <ul>{links}</ul>
        </nav>
        <div className="nav-actions">
          <LanguageSwitch />
          <a href="#contact" className="btn nav-cta">
            {t.nav.cta}
          </a>
          <button
            type="button"
            className="nav-menu-button"
            aria-haspopup="dialog"
            onClick={() => menuRef.current?.showModal()}
          >
            {t.nav.menu}
          </button>
        </div>
      </div>

      <dialog ref={menuRef} className="menu" aria-label={t.nav.menu}>
        <div className="menu-inner">
          <button type="button" className="nav-menu-button" onClick={closeMenu}>
            {t.nav.close}
          </button>
          <nav
            aria-label={t.nav.label}
            onClick={(e) => e.target.closest("a") && closeMenu()}
          >
            <ul className="menu-links">
              {links}
              <li>
                <a href="#contact">{t.nav.cta}</a>
              </li>
            </ul>
          </nav>
          <ul className="menu-social">
            <li>
              <a href={LINKS.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={LINKS.strava} target="_blank" rel="noopener noreferrer">
                Strava
              </a>
            </li>
          </ul>
        </div>
      </dialog>
    </header>
  );
};

export default Nav;
