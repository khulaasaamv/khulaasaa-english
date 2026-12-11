import EnglishCategoryNav from "../../components/EnglishCategoryNav";
import "../../components/english-category-nav.css";
import EnglishDimToggle from "../../components/EnglishDimToggle";
import { cache } from "react";
import { topics } from "../../../lib/englishTopics";
import { notFound } from "next/navigation";
import SiteFooter from "../../components/SiteFooter";
import {
  getEnglishArticles,
  getEnglishArticlesBySlug,
  getEnglishTopicArchive
} from "../../../lib/englishApi";

import {
  getEnglishCategories
} from "../../../lib/englishCategories";

const getTopicStories = cache(async (slug, page) => {
  const result = await getEnglishTopicArchive(slug, page);
  if (result === null) notFound();
  return result;
});
const isTopic = slug => Object.hasOwn(topics, slug);
function topicPage(params) {
  const raw = params?.page;
  if (raw === undefined) return 1;
  if (typeof raw !== "string" || !/^[1-9]\d{0,4}$/.test(raw) || Number(raw)>10000) notFound();
  return Number(raw);
}
const topicHref = (slug,page) => "/en/"+slug+(page>1?"?page="+page:"");

const sections = {
  "latest-news": {
    name: "Latest News",
    aliases: [],
  },

  world: {
    name: "World News",
    aliases: ["world news", "world"],
  },

  reports: {
    name: "Reports",
    aliases: ["reports", "report"],
  },

  business: {
    name: "Business",
    aliases: ["business"],
  },

  sports: {
    name: "Sports",
    aliases: ["sports", "sport"],
  },

  local: {
    name: "Local",
    aliases: ["local", "national", "news"],
  },
};

const navItems = [
  { name: "Home", href: "/en" },
  { name: "Latest News", href: "/en/latest-news" },
  { name: "World News", href: "/en/world" },
  { name: "Reports", href: "/en/reports" },
  { name: "Business", href: "/en/business" },
  { name: "Sports", href: "/en/sports" },
  { name: "Local", href: "/en/local" },
  { name: "Gallery", href: "/en/gallery" },
];

function normalize(value = "") {
  return String(value).trim().toLowerCase();
}

function headline(article) {
  return article?.short_title || article?.title || "";
}

function image(article) {
  return (
    article?.image ||
    article?.main_image ||
    article?.thumbnail ||
    null
  );
}

function categoryName(article) {
  return article?.categories?.[0]?.name || "News";
}

function formatPublished(value) {
  if (!value) return "";

  const date = new Date(value);
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);

  if (minutes < 1) return "Just now";

  if (minutes < 60) {
    return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  }

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Indian/Maldives",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export async function generateMetadata({ params, searchParams }) {
  const { category } = await params;
  if (isTopic(category)) {
    const topic = topics[category];
    const page = topicPage(await searchParams);
    const archive = await getTopicStories(category,page);
    const url = topicHref(category,page);
    const title = topic.name + " News" + (page>1?" – Page "+page:"");
    return { title, description: topic.description + (page>1?" Browse archive page "+page+".":""), alternates: { canonical: url }, ...(archive.data.length ? {} : { robots: { index: false, follow: true, googleBot:{index:false,follow:true} } }), openGraph: { type: "website", locale: "en_MV", url, title, description: topic.description } };
  }
  let name = sections[category]?.name;
  if (!name) {
    const categories = await getEnglishCategories();
    const found = categories.flatMap(parent => [parent, ...(parent.children || [])]).find(item => item.slug === category || item.href === "/en/" + category);
    if (!found) notFound();
    name = found.name;
  }
  const url = "/en/" + encodeURIComponent(category);
  return {
    title: ["politics","housing","economy"].includes(category) ? "Maldives " + name + " News" : name + " | Maldives News",
    description: "Latest " + name.toLowerCase() + " stories and updates from Khulaasaa in English.",
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "en_MV", siteName: "Khulaasaa", url, title: name + " | Khulaasaa" },
  };
}

// Topic pagination uses request searchParams; render on demand and cache API reads.
export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params, searchParams }) {
  const { category } = await params;


  let section = sections[category];
  let sectionArticles = [];
  let archive = null;

  if (isTopic(category)) {
    section = topics[category];
    archive = await getTopicStories(category,topicPage(await searchParams));
    sectionArticles = archive.data;
  } else if (category === "latest-news") {
    sectionArticles = await getEnglishArticles(100);
  } else {
    const categories = await getEnglishCategories();

    const allCategories = categories.flatMap(parent => [
      parent,
      ...(parent.children || [])
    ]);

    const selectedCategory = allCategories.find(item =>
      item.href === `/en/${category}` ||
      item.slug === category
    );

    if (!selectedCategory) {
      notFound();
    }

    section = {
      name: section?.name || selectedCategory.name,
      aliases: []
    };

    sectionArticles = await getEnglishArticlesBySlug(
      selectedCategory.slug,
      100
    );

    if (sectionArticles === null) {
      notFound();
    }
  }

  const lead = sectionArticles[0] || null;
  const remaining = sectionArticles.slice(1);

  return (
    <>
<div className="category-mobile-topbar">
  <EnglishDimToggle className="category-mobile-dim" />

  <a
    href="/en"
    className="category-mobile-logo-link"
    aria-label="Khulaasaa English home"
  >
    <img
      src="https://khulaasaa-english.vercel.app/logo.png"
      alt="Khulaasaa"
      className="category-mobile-logo"
    />
  </a>

  <details className="category-mobile-sections">
    <summary aria-label="Open categories">
      ☰
    </summary>

    <nav>
      <EnglishCategoryNav mobile />

      <a
        href="https://www.khulaasaa.com/"
        className="category-mobile-edition"
      >
        Dhivehi edition ↗
      </a>
    </nav>
  </details>
</div>
<main className="category-page">
        <div className="container">

          <a href="/en" className="category-desktop-back">← Home</a>

        <header className="category-hero-header">
            <div>
<h1>
                {section.name}<span>.</span>
              </h1>
            </div>
          </header>
          {isTopic(category) && <p style={{margin:"0 0 24px",lineHeight:1.6}}>{topics[category].description} Browse relevant stories from our published English archive. {category === "weather" && <a href="/live/weather">Visit the live weather centre</a>}</p>}

          {lead ? (
            <>
              <section className="category-lead">
                <a href={`/en/post/${lead.id}`}>
                  {image(lead) ? (
                    <img
                      src={image(lead)}
                      alt={headline(lead)}
                      className="category-lead-image"
                    />
                  ) : (
                    <div className="category-placeholder category-lead-image">
                      K.
                    </div>
                  )}
                </a>

                <div className="category-lead-copy">
                  <span className="eyebrow">
                    {categoryName(lead)}
                  </span>

                  <h2>
                    <a href={`/en/post/${lead.id}`}>
                      {headline(lead)}
                    </a>
                  </h2>

                  {lead.summary && (
                    <p>{lead.summary}</p>
                  )}

                  <div className="category-story-meta">
                    <span>{lead.author || "Khulaasaa"}</span>
                    <span>{formatPublished(lead.published_at)}</span>
                  </div>
                </div>
              </section>

              <section className="category-story-grid">
                {remaining.map((story) => (
                  <article
                    className="category-story-card"
                    key={story.id}
                  >
                    <a href={`/en/post/${story.id}`}>
                      {image(story) ? (
                        <img
                          src={image(story)}
                          alt={headline(story)}
                          className="category-card-image"
                        />
                      ) : (
                        <div className="category-placeholder category-card-image">
                          K.
                        </div>
                      )}
                    </a>

                    <div>
                      <span className="eyebrow">
                        {categoryName(story)}
                      </span>

                      <h2>
                        <a href={`/en/post/${story.id}`}>
                          {headline(story)}
                        </a>
                      </h2>

                      {story.summary && (
                        <p>{story.summary}</p>
                      )}

                      <span className="story-meta">
                        {formatPublished(story.published_at)}
                      </span>
                    </div>
                  </article>
                ))}
              </section>
            </>
          ) : (
            <section className="category-empty">
              <h2>No stories published in {section.name} yet.</h2>
              <p>
                {isTopic(category) ? "Relevant stories will appear here when available." : "Stories will appear here automatically when English articles are published under this section."}
              </p>
            </section>
          )}
          {archive && archive.total>0 && <nav aria-label="Archive pagination" style={{display:"flex",flexWrap:"wrap",justifyContent:"center",alignItems:"center",gap:16,padding:"24px 0"}}>
            {archive.page>1 && <a href={topicHref(category,archive.page-1)} rel="prev">← Newer stories</a>}
            <span>Page {archive.page} of {archive.last_page} · {archive.total} stories</span>
            {archive.page<archive.last_page && <a href={topicHref(category,archive.page+1)} rel="next">Older stories →</a>}
          </nav>}

        </div>
      </main>

      <SiteFooter />
    </>
  );
}