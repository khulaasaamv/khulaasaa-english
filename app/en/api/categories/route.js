import { getEnglishCategories } from "../../../../lib/englishCategories";
export async function GET() {
  try {
    const data = await getEnglishCategories();
    return Response.json(data, { headers: {"Cache-Control":"public, s-maxage=60, stale-while-revalidate=120"} });
  } catch {
    return Response.json({message:"Category directory temporarily unavailable"},{status:503,headers:{"Retry-After":"60"}});
  }
}
