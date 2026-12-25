import { HTML_LANG, LANGUAGES, pathFor, useLanguage } from "../../i18n/useLanguage";

// Real links, so the other language is reachable without JavaScript too. With
// it, the switch happens in place and keeps the reader's spot.
const LanguageSwitch = () => {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="lang-switch" role="group" aria-label={t.langSwitch}>
      {LANGUAGES.map((code) => (
        <a
          key={code}
          href={pathFor(code)}
          lang={HTML_LANG[code]}
          hrefLang={HTML_LANG[code]}
          aria-current={lang === code ? "true" : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            if (code !== lang) setLang(code);
          }}
        >
          {code.toUpperCase()}
          <span className="vh">{code === "pt" ? " Português" : " English"}</span>
        </a>
      ))}
    </div>
  );
};

export default LanguageSwitch;
