// True only in the single-file "artifact" build (see scripts/build-artifact.mjs).
// In the normal Next.js app this is always false.
declare const __EMBED__: boolean | undefined;
export const EMBED: boolean = typeof __EMBED__ !== "undefined" && __EMBED__;
