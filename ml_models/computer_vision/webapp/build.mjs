import { cp, mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, "dist");
const apiUrl = process.env.CAMERA_API_URL ?? "";

await mkdir(output, { recursive: true });

for (const file of ["index.html", "styles.css", "app.js", "faces.webp"]) {
  await cp(path.join(root, file), path.join(output, file));
}

await writeFile(
  path.join(output, "config.js"),
  `window.CAMERA_API_URL = ${JSON.stringify(apiUrl)};\n`,
  "utf8",
);