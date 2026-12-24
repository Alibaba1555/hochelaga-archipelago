import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// The address of each page and the file its code starts from.
const PAGES = {
  "": "src/pages/Opening.flight2.jsx",
  intro: "src/pages/Opening.flight2.jsx",
  map: "src/components/stylizedMapPreview/page/StylizedMapPage.jsx",
  credits: "src/pages/Credits.jsx",
};

// GitHub Pages only answers for files that exist, so /map/ and /credits/ each
// get an index.html of their own (the same page, one folder down). Each one
// also starts fetching its page's code at once, instead of after the main
// script has loaded.
const pagesForGitHub = {
  name: "pages-for-github",
  apply: "build",
  enforce: "post",
  generateBundle(options, bundle) {
    const home = bundle["index.html"];
    const html = home.source;
    const codeOf = (source) => {
      const files = new Set();
      const add = (name) => {
        const chunk = bundle[name];
        if (!chunk || chunk.isEntry || files.has(name)) return;
        files.add(name);
        chunk.imports.forEach(add);
      };
      const page = Object.values(bundle).find((file) =>
        file.isDynamicEntry && file.moduleIds.some((id) => id.replaceAll("\\", "/").endsWith(source)));
      if (page) add(page.fileName);
      return [...files];
    };
    for (const [folder, source] of Object.entries(PAGES)) {
      const links = codeOf(source)
        .map((file) => `    <link rel="modulepreload" crossorigin href="./${file}">\n`).join("");
      const page = html.replace(/[ \t]*<\/head>/, `${links}  </head>`);
      if (folder) {
        this.emitFile({ type: "asset", fileName: `${folder}/index.html`, source: page.replaceAll('"./', '"../') });
      } else {
        home.source = page;
      }
    }
  },
};

// See the script in index.html: only for when it is opened without Vite.
const withoutForwarding = {
  name: "without-forwarding",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => html.replace(/\s*<script id="to-docs">[\s\S]*?<\/script>/, ""),
  },
};

export default defineConfig({
  // Relative addresses: the site works in any folder, so the repository can
  // have any name (see also src/siteRoot.js).
  base: "./",
  plugins: [react(), tailwindcss(), withoutForwarding, pagesForGitHub],
  build: {
    // GitHub Pages publishes this folder.
    outDir: "docs",
    chunkSizeWarningLimit: 7000, // the map's coastlines are 6.7 MB (0.6 MB compressed)
  },
});
