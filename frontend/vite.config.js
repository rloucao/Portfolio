import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build, defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const assetsInclude = ["**/*.JPEG", "**/*.jpeg", "**/*.jpg", "**/*.png", "**/*.svg"];

/**
 * Writes the finished page into the HTML, once per language: "/" in English
 * and "/pt/" in Portuguese. The text is there before any JavaScript runs, for
 * search engines, link previews and slow phones; React then takes it over.
 * Lives in a plugin so a plain `vite build` always does it.
 */
const prerender = () => {
  let config;
  return {
    name: "prerender",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      if (config.build.ssr) return;
      const temp = path.join(config.root, "node_modules/.prerender");
      const dist = path.resolve(config.root, config.build.outDir);

      await build({
        configFile: false,
        root: config.root,
        mode: config.mode,
        logLevel: "warn",
        plugins: [react()],
        assetsInclude,
        build: { ssr: "src/entry-server.jsx", outDir: temp, emptyOutDir: true },
      });

      const { pages } = await import(`${pathToFileURL(path.join(temp, "entry-server.js"))}?${Date.now()}`);
      const template = await readFile(path.join(dist, "index.html"), "utf8");

      // The two typefaces in the first screen, fetched early so it doesn't
      // change shape while the visitor is reading it.
      const fonts = (await readdir(path.join(dist, "assets")))
        .filter((f) => /^(archivo-latin-wdth-normal|bebas-neue-latin-400).*\.woff2$/.test(f))
        .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`)
        .join("\n    ");

      for (const page of pages()) {
        const html = template
          .replace(/<html lang="[^"]*">/, `<html lang="${page.htmlLang}">`)
          .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => `${page.head}\n    ${fonts}`)
          .replace("<!--app-->", () => page.body);
        const file = path.join(dist, page.path, "index.html");
        await mkdir(path.dirname(file), { recursive: true });
        await writeFile(file, html);
      }
      await rm(temp, { recursive: true, force: true });
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerender()],
  assetsInclude,
});
