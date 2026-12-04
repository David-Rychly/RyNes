import { createApp } from "./app";

const port = Number(process.env.API_PORT ?? 4001);

createApp().listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
