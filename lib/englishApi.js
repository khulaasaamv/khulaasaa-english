const API_BASE = "https://alpha.khulaasaa.com/api";

export async function getEnglishArticles(limit = 20, category = null) {
  const params = new URLSearchParams();

  params.set("limit", String(limit));

  if (category) {
    params.set("category", category);
  }

  const response = await fetch(
    `${API_BASE}/english/articles?${params.toString()}`,
    {
      next: {
        revalidate: 60, tags: ["english-articles"],
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to load English articles: ${response.status}`
    );
  }

  const result = await response.json();

  return result.data || [];
}

export async function getEnglishArticle(id) {
  const response = await fetch(
    `${API_BASE}/english/articles/${id}`,
    {
      next: {
        revalidate: 60, tags: ["english-articles"],
      },
    }
  );

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Failed to load English article: ${response.status}`);
  const result = await response.json();
  if (!result.data?.id) throw new Error("Invalid article API response");
  return result.data;
}

export function articleUrl(article) {
  return `/en/post/${article.id}`;
}

export function primaryCategory(article) {
  return article.categories?.[0]?.name || "News";
}

export async function getEnglishArticlesBySlug(
  slug,
  limit = 100
) {
  const params = new URLSearchParams({
    category_slug: slug,
    limit: String(limit),
  });

  const response = await fetch(
    `${API_BASE}/english/articles?${params.toString()}`,
    {
      next: {
        revalidate: 60,
        tags: ["english-articles"],
      },
    }
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Failed to load category: ${response.status}`
    );
  }

  const result = await response.json();

  return result.data || [];
}


export async function getEnglishTopicArchive(slug,page=1) {
  if (!["weather","tourism","aviation"].includes(slug) || !Number.isSafeInteger(page) || page<1 || page>10000) return null;
  const response=await fetch(API_BASE+"/seo/english-topics/"+slug+"?page="+page,{
    next:{revalidate:60},signal:AbortSignal.timeout(10000),headers:{Accept:"application/json"}
  });
  if(response.status===404)return null;
  if(!response.ok)throw new Error("Topic archive API unavailable: "+response.status);
  const result=await response.json();
  if(!Array.isArray(result.data)||result.data.length>24||result.page!==page||!Number.isSafeInteger(result.total)||result.total<0||!Number.isSafeInteger(result.last_page)||result.last_page<page)throw new Error("Invalid topic archive response");
  if(result.data.some(a=>a?.language!=="en"||a?.status!=="published"||!Number.isSafeInteger(a.id)||a.id<=0))throw new Error("Invalid topic archive article");
  return result;
}
