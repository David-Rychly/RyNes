// The version that's deployed now, for the update banner (components/pwa/update-banner.tsx).
// Static: prerendered at build, so each deployment answers with its own version.
export function GET() {
  return Response.json({ version: process.env.APP_VERSION });
}
