// Brings this version up to date with the full project, which has to be the
// folder around this one or the one next to it (../CART470Project).
//
//   npm run update                     the code, then the texts, pictures and sounds, then docs/
//   npm run update -- --code           only the code, then docs/
//   npm run update -- --data           only the texts, pictures and sounds, then docs/
//   npm run update -- --from http://localhost:3001
//                                      read the texts from the server on this computer, not the live site
//   npm run update -- --project D:\maps\CART470Project
//                                      the full project is somewhere else
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { soundName, tidy } from "./tidy.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const places = [option("--project"), "..", "../CART470Project"].filter(Boolean)
  .map((place) => path.resolve(HERE, place, "interactive-map-app"));
const PROJECT = places.find((place) => fs.existsSync(path.join(place, "src/main.jsx")));
const SERVER = option("--from", "https://archipel-hochelaga.onrender.com").replace(/\/+$/, "");
const only = args.includes("--code") || args.includes("--data");

const read = (file) => fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const isText = (file) => /\.(jsx?|css|json|geojson|md|txt|svg)$/.test(file);
// Writes a file only when its content is different. Answers true if it was.
function write(file, content) {
  const next = Buffer.from(content);
  if (fs.existsSync(file) && fs.readFileSync(file).equals(next)) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, next);
  return true;
}
function filesIn(folder) {
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(HERE, path.join(entry.parentPath, entry.name)).replaceAll("\\", "/"));
}
const stop = (message) => { console.error("\n" + message); process.exit(1); };

// ---------------------------------------------------------------- the code

// Written for this version: never replaced.
const OWN = ["src/main.jsx", "src/allStyles.js", "src/base.css", "src/siteRoot.js"];

// The places where the full project asks its server. Here they read the files
// saved in public/data/ instead. The text on the left has to be found exactly
// as it is; if it is not, that file has changed and needs a look.
const CHANGES = {
  "src/components/Database.jsx": [
    ['fetch("/api/islands")', 'fetch(SITE_ROOT + "data/islands.json")'],
  ],
  "src/components/islandDataContext.js": [
    ["so they don't fetch /api/islands again", "so they don't load them again"],
  ],
  "src/components/islandPhotos.js": [
    ["export function photoSrc(driveFileId) {\n  return `/api/images/${driveFileId}`;",
      "// driveFileId: in this version, the name of a file in public/data/images/.\nexport function photoSrc(driveFileId) {\n  return `${SITE_ROOT}data/images/${driveFileId}`;"],
  ],
  "src/components/islandSounds.js": [
    ["export function soundSrc(driveFileId) {\n  return `/api/audio/${driveFileId}`;",
      "// driveFileId: in this version, the name of a file in public/data/sounds/.\nexport function soundSrc(driveFileId) {\n  return `${SITE_ROOT}data/sounds/${driveFileId}`;"],
  ],
  "src/components/stylizedMapPreview/folioContent.js": [
    ["`/api/images/${record.decorationImageID}`", "photoSrc(record.decorationImageID)"],
    // "St. Lawrence" is not the end of a sentence.
    ["first.match(/^(.{40,}?[.!?…])\\s+(.+)$/s)", "first.match(/^(.{39,}?(?:[^t]|[^S]t)[.!?…])\\s+(.+)$/s)"],
  ],
  "src/components/credits/creditsData.js": [
    ["// The credits come only from the server (GET /api/credits, edited on the\n// admin page, Credits tab). No file to fall back on: if the server cannot\n// answer, the page says so, so an old list is never shown as current.\n",
      "// The credits, read from public/data/credits.json.\n"],
    ["fetch('/api/credits', { cache: 'no-store' })", "fetch(SITE_ROOT + 'data/credits.json')"],
  ],
  "src/components/introFlight2/IntroFlight.jsx": [
    ["import.meta.env.BASE_URL+'intro/v2/'", "SITE_ROOT+'intro/v2/'"],
  ],
  // The map opens in the language the intro was shown in, also when the
  // visitor never touched the switch (the intro starts in English, the map in
  // French).
  "src/pages/Opening.flight2.jsx": [
    ["  const explore=()=>{\n", "  const explore=()=>{\n    choose(lang)\n"],
  ],
  // Two recordings of an earlier intro, no longer played (3.7 MB).
  "src/components/opening/introAudio.js": [
    ["import bellUrl from '../../assets/audio/Opening/BELL.mp3?url';\n", ""],
    ["import carUrl from '../../assets/audio/Opening/CarPassing.mp3?url';\n", ""],
    ["    'BELL.mp3': bellUrl,\n", ""],
    ["    'CarPassing.mp3': carUrl,\n", ""],
  ],
};

// Files the pages use without importing them by name, and the licences.
const ALSO = [
  ...["Dial", "DialEra", "Notch", "Latch"].flatMap((name) => ["", 2, 3].map((n) => name + n)),
  ...["Tooth", "Key"].flatMap((name) => ["", 2, 3, 4].map((n) => name + n)),
  ...["", 2, 3, 4, 5].map((n) => "Lap" + n),
  "Open", "Close", "KeyReturn", "Page", "PaperSlide", "PaperTouch", "Fold", "Card", "Splash", "Drip",
].map((name) => `src/assets/audio/Map/${name}.mp3`).concat([
  "src/assets/audio/Map/SOURCES.md",
  "src/components/cloudTransition/png/ASSETS.md",
  ...["Allura-OFL", "Cormorant-Garamond-OFL", "EB-Garamond-OFL", "IM-Fell-English-License"]
    .map((name) => `src/components/stylizedMapPreview/fonts/${name}.txt`),
  "public/favicon-gull.svg",
  ...["shore-5600.png", "shore-2800.png", "land-sdf-wide.png", "map-end-frame-1920x1080.png",
    "map-end-frame-1440x900.png", "fell.ttf", "garamond.woff2", "italic.woff2"].map((name) => `public/intro/v2/${name}`),
]);

// The files a script or a stylesheet names, relative to it.
function importsOf(file, text) {
  const patterns = file.endsWith(".css")
    ? [/@import\s+["']([^"']+)["']/g, /url\(\s*["']?([^"')]+)["']?\s*\)/g]
    : /\.jsx?$/.test(file) ? [/^\s*(?:import|export)\s[^"'`;=]*?\bfrom\s*["']([^"']+)["']/gm,
      /^\s*import\s*["']([^"']+)["']/gm, /\bimport\(\s*["']([^"']+)["']\s*\)/g] : [];
  return patterns.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => match[1].split("?")[0]))
    .filter((name) => name.startsWith("."))
    .map((name) => path.posix.join(path.posix.dirname(file), name));
}

function updateCode() {
  if (!PROJECT) stop(`The full project was not found. Looked for:\n${places.join("\n")}\nSay where it is with --project.`);
  const kept = new Set();
  let changed = 0;
  // From src/main.jsx, follow every import: only what the pages use is copied.
  const queue = ["src/main.jsx", ...ALSO];
  while (queue.length) {
    const file = queue.pop();
    if (kept.has(file)) continue;
    kept.add(file);
    const own = OWN.includes(file);
    const from = path.join(own ? HERE : PROJECT, file);
    if (!fs.existsSync(from)) stop(`${file} is used but is not in the full project.`);
    if (!isText(file)) {
      if (write(path.join(HERE, file), fs.readFileSync(from))) changed++;
      continue;
    }
    let text = read(from);
    for (const [before, after] of CHANGES[file] ?? []) {
      if (!text.includes(before)) stop(`${file} has changed in the full project, look at it by hand. Not found:\n${before}`);
      text = text.replace(before, () => after);
    }
    if (!own && text.includes("SITE_ROOT")) {
      const root = path.posix.relative(path.posix.dirname(file), "src/siteRoot.js");
      const line = `import { SITE_ROOT } from "${root.startsWith(".") ? root : "./" + root}";\n`;
      const first = text.search(/^import /m);
      text = first < 0 ? line + text : text.slice(0, first) + line + text.slice(first);
    }
    if (!own && write(path.join(HERE, file), text)) changed++;
    queue.push(...importsOf(file, text));
  }
  // What is no longer used goes.
  const gone = [...filesIn(path.join(HERE, "src")), ...filesIn(path.join(HERE, "public/intro"))].filter((file) => !kept.has(file));
  gone.forEach((file) => fs.rmSync(path.join(HERE, file)));
  console.log(`Code: ${kept.size} files, ${changed} new or changed, ${gone.length} removed.`);
}

// ------------------------------------------- the texts, pictures and sounds

// Which saved file is which picture or sound on the server (its ID there,
// hashed). One that is in this list already is not downloaded again.
const LIST = path.join(HERE, "tools/media.json");
const DATA = path.join(HERE, "public/data");

async function ask(address) {
  const response = await fetch(SERVER + address).catch((error) => stop(`Could not reach ${SERVER}: ${error.cause?.message ?? error.message}`));
  if (!response.ok) stop(`${SERVER}${address} answered ${response.status}.`);
  return response;
}
async function askJson(address) {
  const text = await (await ask(address)).text();
  try { return JSON.parse(text); } catch { return stop(`${SERVER} is still waking up. Try again in a minute.`); }
}

const mark = (id) => createHash("sha256").update(id).digest("hex").slice(0, 16);
const slug = (name) => name.replace(/\.[^.]*$/, "").replace(/([a-z0-9])([A-Z])/g, "$1-$2")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/svg+xml": ".svg",
  "audio/mpeg": ".mp3", "audio/wav": ".wav", "audio/x-wav": ".wav", "audio/mp4": ".m4a", "audio/x-m4a": ".m4a", "audio/ogg": ".ogg" };

async function updateData() {
  const [islands, credits] = [await askJson("/api/islands"), await askJson("/api/credits")];
  const list = fs.existsSync(LIST) ? JSON.parse(read(LIST)) : {};
  const used = new Set();

  // The saved file of a picture or sound, downloaded the first time.
  async function saved(kind, id, name) {
    const folder = kind === "audio" ? "sounds" : "images";
    const key = mark(id);
    if (!list[key] || !fs.existsSync(path.join(DATA, folder, list[key]))) {
      const response = await ask(`/api/${kind}/${id}`);
      const extension = EXTENSIONS[response.headers.get("content-type")?.split(";")[0]] ?? path.extname(name);
      const taken = new Set(Object.values(list));
      let file = slug(name) + extension;
      for (let n = 2; taken.has(file); n++) file = `${slug(name)}-${n}${extension}`;
      write(path.join(DATA, folder, file), Buffer.from(await response.arrayBuffer()));
      list[key] = file;
      console.log(`  saved ${folder}/${file}`);
    }
    used.add(`public/data/${folder}/${list[key]}`);
    return list[key];
  }
  const drawings = new Map((await askJson("/api/images")).map((image) => [image.driveFileId, image.name]));

  // One language of an island, with only the links that are shown.
  const language = (entry) => entry?.enabled === false ? { enabled: false } : {
    name: entry?.name ?? "",
    description: entry?.description ?? "",
    enabled: true,
    connections: (entry?.connections ?? [])
      .filter((link) => link.enabled)
      .map(({ _id, category, name, description, linkedIsland }) => ({ _id, category, name, description, linkedIsland, enabled: true })),
  };

  const records = [];
  // Without a mapID, an island is not on the map.
  for (const island of islands.filter((record) => record.mapID).map(tidy)) {
    const record = { _id: island._id, mapID: island.mapID, enabled: island.enabled };
    if (island.enabled) {
      const photos = island.images?.length ? island.images : island.imageID ? [{ driveFileId: island.imageID }] : [];
      const sounds = island.sounds?.length ? island.sounds : island.audio?.driveFileId
        ? [{ driveFileId: island.audio.driveFileId, fileName: island.audio.name, kind: "ambient", volume: 0.8 }] : [];
      record.images = [];
      for (const { driveFileId, caption } of photos) {
        record.images.push({ driveFileId: await saved("images", driveFileId, island.mapID), caption: { FR: caption?.FR ?? "", EN: caption?.EN ?? "" } });
      }
      record.sounds = [];
      for (const { driveFileId, fileName, name, kind, volume } of sounds) {
        record.sounds.push({ driveFileId: await saved("audio", driveFileId, fileName || island.mapID), fileName, name: soundName(fileName, name), kind, volume });
      }
      record.decorationImageID = island.decorationImageID
        ? await saved("images", island.decorationImageID, drawings.get(island.decorationImageID) ?? `${island.mapID}-drawing`) : "";
      record.EN = language(island.EN);
      record.FR = language(island.FR);
    }
    records.push(record);
  }
  records.sort((a, b) => a.mapID.localeCompare(b.mapID));

  const { page, sections, gullLines } = credits;
  write(path.join(DATA, "islands.json"), JSON.stringify(records, null, 2) + "\n");
  write(path.join(DATA, "credits.json"), JSON.stringify({ page, sections, gullLines }, null, 2) + "\n");
  // Pictures and sounds no island uses any more go.
  const gone = [...filesIn(path.join(DATA, "images")), ...filesIn(path.join(DATA, "sounds"))].filter((file) => !used.has(file));
  gone.forEach((file) => fs.rmSync(path.join(HERE, file)));
  const names = new Set([...used].map((file) => path.posix.basename(file)));
  write(LIST, JSON.stringify(Object.fromEntries(Object.entries(list).filter(([, file]) => names.has(file))), null, 2) + "\n");
  console.log(`Texts: ${records.length} islands, ${sections.length} credits sections. Pictures and sounds: ${used.size}, ${gone.length} removed.`);
}

// -------------------------------------------------------------------- run

if (!only || args.includes("--code")) updateCode();
if (!only || args.includes("--data")) await updateData();
await build({ root: HERE, logLevel: "warn" });
console.log("docs/ is built. Commit and push this folder to publish it.");
