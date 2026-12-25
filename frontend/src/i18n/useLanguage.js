import { createContext, useContext } from "react";
import en from "../content/en";
import pt from "../content/pt";

export const DICTIONARIES = { en, pt };
export const LANGUAGES = ["en", "pt"];
export const HTML_LANG = { en: "en", pt: "pt-PT" };

// Each language has its own address, so both can be linked to and found.
export const pathFor = (lang) => (lang === "pt" ? "/pt/" : "/");
export const langFromPath = (path) => (/^\/pt(\/|$)/.test(path) ? "pt" : "en");

export const LanguageContext = createContext({
  lang: "en",
  t: en,
  setLang: () => {},
});

export const useLanguage = () => useContext(LanguageContext);
