import { renderToString } from "react-dom/server";
import App from "./App";
import { DICTIONARIES, HTML_LANG, LANGUAGES, pathFor } from "./i18n/useLanguage";

const SITE = "https://rloucao.dev";

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// "/" is English. A visitor whose saved choice, or failing that whose browser,
// is Portuguese is sent on to "/pt/" before anything is drawn.
const REDIRECT = `<script>(function(){var s=null;try{s=localStorage.getItem("lang")}catch(e){}if(s?s==="pt":/^pt/i.test(navigator.language))location.replace("/pt/"+location.hash)})()</script>`;

const head = (lang) => {
  const { meta } = DICTIONARIES[lang];
  const title = escape(meta.title);
  const description = escape(meta.description);
  return [
    lang === "en" ? REDIRECT : "",
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${SITE}${pathFor(lang)}" />`,
    `<link rel="canonical" href="${SITE}${pathFor(lang)}" />`,
    ...LANGUAGES.map(
      (l) => `<link rel="alternate" hreflang="${HTML_LANG[l]}" href="${SITE}${pathFor(l)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${SITE}/" />`,
  ]
    .filter(Boolean)
    .join("\n    ");
};

/** Every page to write, called by the prerender step in vite.config.js. */
export const pages = () =>
  LANGUAGES.map((lang) => ({
    path: pathFor(lang),
    htmlLang: HTML_LANG[lang],
    head: head(lang),
    body: renderToString(<App lang={lang} />),
  }));
