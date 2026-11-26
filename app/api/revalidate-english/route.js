import { revalidateTag, revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";

export async function POST(request) {
  const secret = process.env.ENGLISH_REVALIDATE_SECRET;
  const authorization = request.headers.get("authorization") || "";

  if (!secret) {
    return Response.json(
      { error: "Not configured" },
      { status: 503 }
    );
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(authorization);

  if (
    expected.length !== received.length ||
    !timingSafeEqual(expected, received)
  ) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  revalidateTag("english-articles", { expire: 0 });

  revalidatePath("/en");
  revalidatePath("/en/[category]", "page");
  revalidatePath("/en/post/[slug]", "page");

  return Response.json({
    success: true,
    revalidated: true,
    timestamp: new Date().toISOString(),
  });
}
