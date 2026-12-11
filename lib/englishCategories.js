
const API_BASE = "https://alpha.khulaasaa.com/api";

const legacyPaths = {
  news: "/en/local",
  local: "/en/local",
  national: "/en/local",
  report: "/en/reports",
  reports: "/en/reports",
  "world-news": "/en/world",
  world: "/en/world",
};

export async function getEnglishCategories() {
  const response = await fetch(
    `${API_BASE}/seo/english-categories?include_subcategories=1`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      next: {
        revalidate: 60,
        tags: ["english-categories"],
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Failed to load English categories: ${response.status}`
    );
  }

  const result = await response.json();

  if (!Array.isArray(result)) {
    throw new Error("Invalid English category response");
  }

  return result.map(category => ({
    ...category,

    href:
      legacyPaths[category.slug] ||
      `/en/${category.slug}`,

    children: Array.isArray(category.children)
      ? category.children.map(child => ({
          ...child,
          href: `/en/${child.slug}`,
          parent_id: category.id,
        }))
      : [],
  }));
}
