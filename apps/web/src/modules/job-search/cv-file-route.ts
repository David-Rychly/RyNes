import "server-only";
import { getCurrentUser } from "@/core/auth/session";
import { signedDownloadUrl } from "@/lib/cloudinary";
import { fetchCvs } from "./api";

/**
 * GET /job-search/cvs/[id]/file: sends the browser to a CV version's file through a link that works for a few
 * minutes, so the file comes straight from Cloudinary and only someone signed in here can get one.
 * `?download=1` saves it instead of opening it. The proxy already keeps everyone but admins out.
 */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (user.role !== "admin") return new Response("Not found", { status: 404 });

  const { id } = await ctx.params;
  const cv = (await fetchCvs()).find((item) => item.id === id);
  const download = new URL(request.url).searchParams.has("download");
  const link = cv && signedDownloadUrl(cv.url, download);
  if (!link) return new Response("That CV version isn't here any more.", { status: 404 });

  // A fresh link every time: nothing in between may keep this answer.
  return new Response(null, {
    status: 302,
    headers: { Location: link, "Cache-Control": "private, no-store" },
  });
}
