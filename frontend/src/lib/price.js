/** 5 → "€5.00" in English, "5,00 €" in Portuguese. */
export const price = (value, lang) =>
  lang === "pt" ? `${value.toFixed(2).replace(".", ",")}\u00a0€` : `€${value.toFixed(2)}`;
