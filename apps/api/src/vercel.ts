import { createApp } from "./app";

// Entry for Vercel: the app without listen(). Vercel runs it as one function (api/index.js) and calls it per
// request. Local development uses src/index.ts instead.
export default createApp();
