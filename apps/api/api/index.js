// The Vercel Function. vercel.json rewrites every request here, and the bundled Express app handles it with the
// original URL. dist/ is built by tsup in the build step, with the @repo/* packages bundled in.
export { default } from "../dist/vercel.js";
