import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * On-demand revalidation for Sanity publishes.
 *
 * Point a Sanity webhook (create / update / delete) at POST /api/revalidate
 * with the webhook secret set to the same value as the
 * SANITY_REVALIDATE_SECRET environment variable. parseBody verifies the
 * webhook signature, so unsigned requests are rejected.
 *
 * A manual flush is also possible in a browser:
 *   GET /api/revalidate?secret=<SANITY_REVALIDATE_SECRET>
 *
 * The whole site is revalidated (revalidatePath on the root layout) rather
 * than by cache tag: the site is small, publishes are infrequent, and this
 * does not depend on next-sanity's internal tag names.
 */

type WebhookPayload = {
  _type?: string;
  _id?: string;
  slug?: { current?: string };
};

function flush() {
  // Every frontend page lives under the root layout, so this invalidates
  // the homepage, /tourism, all /tourism/[slug] and /[slug] pages.
  revalidatePath("/", "layout");
  // The sitemap is generated from the same Sanity data.
  revalidatePath("/sitemap.xml");
}

export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(
      req,
      process.env.SANITY_REVALIDATE_SECRET,
    );

    if (!isValidSignature) {
      return new Response("Invalid signature", { status: 401 });
    }

    flush();

    return NextResponse.json({
      revalidated: true,
      type: body?._type ?? null,
      id: body?._id ?? null,
      now: Date.now(),
    });
  } catch (err) {
    console.error("Revalidation webhook failed", err);
    return new Response("Error revalidating", { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");

  if (
    !process.env.SANITY_REVALIDATE_SECRET ||
    secret !== process.env.SANITY_REVALIDATE_SECRET
  ) {
    return new Response("Invalid secret", { status: 401 });
  }

  flush();

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
