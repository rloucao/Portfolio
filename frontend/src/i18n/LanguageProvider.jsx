import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { DICTIONARIES, HTML_LANG, LanguageContext, langFromPath, pathFor } from "./useLanguage";

const LanguageProvider = ({ lang: initial, children }) => {
  const [lang, setLangState] = useState(initial);
  const t = DICTIONARIES[lang];

  // Switches in place, keeping the reader's spot on the page, and moves the
  // address along so a reload or a shared link stays in the same language.
  const setLang = useCallback((next) => {
    setLangState(next);
    window.history.pushState(null, "", pathFor(next) + window.location.hash);
    try {
      localStorage.setItem("lang", next);
    } catch {
      // Not persisting is fine; the choice still holds for this visit.
    }
  }, []);

  useEffect(() => {
    const onBack = () => setLangState(langFromPath(window.location.pathname));
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
    document.title = t.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t.meta.description);
  }, [lang, t]);

  const value = useMemo(() => ({ lang, t, setLang }), [lang, t, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

LanguageProvider.propTypes = {
  lang: PropTypes.oneOf(Object.keys(DICTIONARIES)).isRequired,
  children: PropTypes.node.isRequired,
};

export default LanguageProvider;
