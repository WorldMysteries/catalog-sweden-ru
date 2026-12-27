import { build } from "esbuild";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const { outputFiles: [bundle] } = await build({
  absWorkingDir: fileURLToPath(root),
  entryPoints: ["src/App.tsx"],
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
  charset: "utf8",
});

const { default: App, pages } = await import(`data:text/javascript;base64,${Buffer.from(bundle.contents).toString("base64")}`);
await mkdir(new URL("public/", root), { recursive: true });
await Promise.all(pages.map((page) => writeFile(
  new URL(page.kind === "home" ? "index.html" : `public/${page.slug}.html`, root),
  App(page),
)));
console.log(`Published ${pages.length} pages.`);