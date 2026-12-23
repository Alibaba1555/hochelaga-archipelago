import { StrictMode, Suspense, lazy, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./allStyles.js";
import MapTransition from "./components/mapTransition/MapTransition.jsx";
import { SITE_ROOT } from "./siteRoot.js";

// Three pages: the intro, the map and the credits. Each one loads its own
// code, so the intro does not wait for the map's coastlines. Once a page is up
// and the browser is idle, the pages a visitor goes to next are fetched in the
// background.
const loaded = new Set();
function page(load, next = () => []) {
  let Loaded = null;
  let request = null;
  const preload = () => (request ??= load().then(module => (Loaded = module.default)));
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded })));
  function Page(props) {
    // Chosen once per visit of the page, so it is never mounted twice.
    const [Component] = useState(() => Loaded ?? Lazy);
    // Runs once the page itself is on screen (not while it is loading).
    useEffect(() => preloadLater(next()), []);
    return <Component {...props} />;
  }
  Page.preload = preload;
  return Page;
}

// Soon after a page is up, when the browser has a moment (or after 1.5 s at
// the latest: the intro's animation keeps it busy), fetch the next pages one
// after the other, each only once.
let preloadTimer = 0;
function preloadLater(pages) {
  clearTimeout(preloadTimer);
  preloadTimer = setTimeout(() => {
    const idle = window.requestIdleCallback
      ? callback => window.requestIdleCallback(callback, { timeout: 1500 })
      : callback => setTimeout(callback, 200);
    const step = ([first, ...rest]) => {
      if (!first) return;
      if (loaded.has(first)) return step(rest);
      loaded.add(first);
      idle(() => first.preload().catch(() => {}).finally(() => step(rest)));
    };
    step(pages);
  }, 1200);
}

const Opening = page(() => import("./pages/Opening.flight2.jsx"), () => [StylizedMapPage, Credits]);
const StylizedMapPage = page(() => import("./components/stylizedMapPreview/page/StylizedMapPage.jsx"), () => [Credits, Opening]);
const Credits = page(() => import("./pages/Credits.jsx"), () => [StylizedMapPage, Opening]);

const render = () => createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={SITE_ROOT.replace(/(?<=.)\/$/, "")}>
      <MapTransition>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Opening />} />
            <Route path="/intro" element={<Opening />} />
            <Route path="/map" element={<StylizedMapPage />} />
            <Route path="/credits" element={<Credits />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </MapTransition>
    </BrowserRouter>
  </StrictMode>,
);

// The page asked for is shown once its code is in. Rendering earlier would
// start the cloud transition's large pictures downloading alongside it.
const firstPages = { "": Opening, intro: Opening, map: StylizedMapPage, credits: Credits };
const firstPage = firstPages[location.pathname.slice(SITE_ROOT.length).replace(/\/+$/, "")];
if (firstPage) firstPage.preload().then(render, render);
else render();
