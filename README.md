# The Hochelaga Archipelago

An interactive map of the islands around Montréal, drawn in the style of an old engraved chart. Made in collaboration with Liz Miller (producer, director) in CART 470 at Concordia University.

**[Open the site](https://alibaba1555.github.io/hochelaga-archipelago/)** (use Chrome or Edge: Firefox draws some layers of the map differently)

![The map of the archipelago](readme/map.jpg)

The site is in English and French and has three parts:

- **Intro.** A 3D flight over the chart. Bridges, the port and other landmarks unfold from the paper along the way.
- **Map.** 85 islands. Clicking one opens its page, with its story and, for some, photographs, sounds and links to other islands. The dial in the corner changes the era, searches for an island and leads to the other two parts.
- **Credits.** The map folds into a paper boat, which sails along a street of Montréal houses.

| Intro | Credits |
| --- | --- |
| ![The Champlain Bridge in the intro](readme/intro.jpg) | ![The street in the credits](readme/credits.jpg) |

## About this version

This copy runs on its own, without a server. The full project reads the islands' texts, photographs and sounds and the credits from a server (Express, MongoDB and Google Drive), and has an admin page to edit them. Here they are files in `public/data/`, saved on December 23, 2026, and the admin page is left out.

Entries that were only typed to try the admin page are left out too, and so are the team's working notes in the texts (`tools/tidy.mjs`). For 14 islands with common names, such as Île Ronde or Île Saint-Pierre, it is still to be confirmed which one the map shows.

The full project is at [Jimmy-Le/CART470Project](https://github.com/Jimmy-Le/CART470Project). The scripts that generated the textures, the waterlines, the woods and the intro's town are there too.

## Running it

With [Node.js](https://nodejs.org/) (LTS):

```
npm install
npm run dev
```

- Without installing anything, the built site also opens with any static server, such as VS Code's Live Server.
- `npm run build` writes the site to `docs/`, the folder GitHub Pages publishes.
- `npm run update` copies the code, texts, pictures and sounds again from the full project, then builds. The full project has to be the folder around this one, or `CART470Project` next to it (see `tools/update.mjs`).

## Where things are

| Path | What it is |
| --- | --- |
| `src/components/introFlight2/` | The intro (three.js) |
| `src/components/stylizedMapPreview/` | The map and the islands' pages (React and SVG) |
| `src/components/credits/` | The credits (three.js) |
| `src/components/siteSound.js` | The sounds of the map and the credits |
| `public/data/` | The islands, their photographs and sounds, the credits |
| `docs/` | The built site |

## Credits

- Producer, director: Liz Miller
- Map designers: Arielle Wong, Sherwin Duran, Junming He, Jimmy Le, Tianshun Wu
- Instructor, CART 470: Sabine Rosenberg
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL
- Sounds: sources and licences in [SOURCES.md](src/assets/audio/Map/SOURCES.md)
- Typefaces: IM Fell English, EB Garamond, Cormorant Garamond and Allura, licences in [fonts](src/components/stylizedMapPreview/fonts)

## On the use of AI

This is a content-led project. AI tools were used as assistants during development, not as authors.

### How AI was used

- **Code:** AI coding assistants (Claude, ChatGPT and Gemini) helped debug problems, suggest solutions and write parts of the code. All code was reviewed, tested and adapted by the developer.

### What was done by people

- The concept, the research, the choice of islands, stories and places, and all editorial decisions.
- The content of each island (descriptions, stories and connections), written by Liz Miller and the team.
- The Indigenous content and land acknowledgement, guided by Liz Miller.

No AI-generated images or audio were used.
