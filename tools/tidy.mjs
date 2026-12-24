// This version is for showing the project, so what the database holds is
// tidied a little on its way into public/data/ (tools/update.mjs). The
// database itself is not touched.

// Links that were only typed to try the admin page.
const TRIAL_LINKS = new Set([
  "6b19812ab8610f5d2eff187e", // Montréal: "oil", "today", to Île Sunset
  "6b172c18637b1a7dcc167e8f", // Île Mercier: "oil spill"
  "6b0c5a263514350512894f2d", // Île Deslauriers: "Ils volent."
]);
const isReal = (link) => !TRIAL_LINKS.has(link._id) &&
  (link.name || link.description || link.linkedIsland) &&
  !/^(.)\1{2,}$/.test(link.name); // "aaa" and the like

// Île Mercier has the photograph of Île Sainte-Hélène (the Biosphère).
const WRONG_PHOTO = new Set(["mercier"]);

const NAMES = {
  kennedy: { EN: "Kennedy Island", FR: "Île Kennedy" }, // "Kennedy Island (Milles Iles)" in both
  montreal: { FR: "Montréal" }, // "Montreal"
};

// For recordings without a name: the page shows the name of the file.
const SOUND_NAMES = { "seagulls.mp3": { EN: "Seagulls", FR: "Goélands" } };

// The team's own notes in the texts: a label before the text ("Identification
// to be confirmed (duplicate names in the region) —") and the sentences about
// checking the map's IDs and coordinates.
const LABEL = /^(?:Identification|Map location|Localisation sur la carte) (?:to be confirmed|à confirmer)[^—]*— /;
const NOTE = /\s*[^.]*\b(?:mapID|coordinates should be checked|vérifier les coordonnées)\b[^.]*\./g;
const SPELLING = [["se nourissent", "se nourrissent"], ["autres iles", "autres îles"]];

function tidyText(text = "") {
  const tidied = text.replace(LABEL, "").replace(NOTE, "");
  return SPELLING.reduce((result, [wrong, right]) => result.replaceAll(wrong, right), tidied);
}

export function soundName(fileName, name) {
  return { FR: name?.FR || SOUND_NAMES[fileName]?.FR || "", EN: name?.EN || SOUND_NAMES[fileName]?.EN || "" };
}

export function tidy(island) {
  const result = { ...island };
  if (WRONG_PHOTO.has(island.mapID)) Object.assign(result, { images: [], imageID: "" });
  for (const lang of ["EN", "FR"]) {
    const entry = island[lang];
    if (!entry) continue;
    result[lang] = {
      ...entry,
      name: NAMES[island.mapID]?.[lang] ?? entry.name,
      description: tidyText(entry.description),
      connections: (entry.connections ?? []).filter(isReal)
        .map((link) => ({ ...link, description: tidyText(link.description) })),
    };
  }
  return result;
}
