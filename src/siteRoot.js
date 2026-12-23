// The folder the site is served from: "/" on this computer, "/<repository>/"
// on GitHub Pages. Found from the address of the built script, which is
// always one folder below it (assets/), so nothing has to be changed or
// built again if the repository gets another name.
export const SITE_ROOT = import.meta.env.DEV
  ? "/"
  : new URL(/* @vite-ignore */ "..", import.meta.url).pathname;
