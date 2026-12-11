import { cache } from "react";
import EnglishDimToggle from "../../../components/EnglishDimToggle";
import { notFound } from "next/navigation";
import SiteFooter from "../../../components/SiteFooter";
import ArticleReactions from "../../../components/ArticleReactions";
import ArticleComments from "../../../components/ArticleComments";
import ArticleBody from "../../../components/ArticleBody";
import PublishedTime from "../../../components/PublishedTime";
import ArticleBackLink from "../../../components/ArticleBackLink";
import ArticleShareButton from "../../../components/ArticleShareButton";
import ArticleDesktopHeader from "../../../components/ArticleDesktopHeader";

import {
  getEnglishArticle,
  getEnglishArticles,
} from "../../../../lib/englishApi";

const SITE = "https://www.khulaasaa.com";
const LOGO = SITE + "/assets/img/khulaasaa.png";

function imageUrl(story) {
  for (const value of [story.main_image, story.image, story.thumbnail]) {
    if (typeof value !== "string" || !value.trim()) continue;
    try {
      const url = new URL(value.trim(), SITE);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) continue;
      if (url.hostname === "khulaasaa.sgp1.digitaloceanspaces.com") url.hostname = "khulaasaa.sgp1.cdn.digitaloceanspaces.com";
      if (url.origin === SITE && /^\/assets\/img\/(?:logo|khulaasaa)\./i.test(url.pathname)) continue;
      url.hash = "";
      return url.href;
    } catch {}
  }
  return undefined;
}

function validDate(value) {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const raw = value.trim();
  const normalized = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(raw) ? raw.replace(" ", "T") + "+05:00" : raw;
  const date = new Date(normalized);
  return Number.isFinite(date.getTime()) ? date.toISOString() : undefined;
}

const getDhivehiVersion = cache(async (englishId) => {
  const id = String(englishId ?? "");
  if (!/^[1-9]\d*$/.test(id)) return null;
  try {
    const res = await fetch("https://alpha.khulaasaa.com/api/seo/translation/en/" + id, { next: { revalidate: 60 }, signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const pair = await res.json();
    const dv = String(pair.dv ?? "");
    if (String(pair.en ?? "") !== id || !/^[1-9]\d*$/.test(dv) || dv === id) return null;
    return SITE + "/post/" + dv;
  } catch { return null; }
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const story = await getEnglishArticle(slug);

  if (!story) {
    notFound();
  }

  const image = imageUrl(story);
  const dhivehiVersion = await getDhivehiVersion(story.id);

  const url =
    `https://www.khulaasaa.com/en/post/${story.id}`;

  return {
    title: story.title,
    description:
      story.summary || "Khulaasaa English",
    authors: [{ name: story.author || "Khulaasaa" }],
    alternates: { canonical: url, ...(dhivehiVersion ? { languages: { en: url, dv: dhivehiVersion } } : {}) },
    openGraph: {
      title: story.title,
      description:
        story.summary || "Khulaasaa English",
      url,
      siteName: "Khulaasaa",
      locale: "en_MV",
      type: "article",
      publishedTime: validDate(story.published_at),
      modifiedTime: validDate(story.updated_at) || validDate(story.published_at),
      authors: [story.author || "Khulaasaa"],
      section: story.categories?.[0]?.name,
      images: image ? [{ url: image, alt: story.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: story.title,
      description:
        story.summary || "Khulaasaa English",
      images: image ? [image] : [],
    },
  };
}

function StoryVisual({ story }) {
  const image = imageUrl(story);
  if (image) {
    return (
      <img
        src={image}
        alt={story.image_caption || story.title}
        fetchPriority="high"
        className="article-cover-image"
      />
    );
  }

  return (
    <div className="article-cover-placeholder">
      <span className="article-cover-k">K.</span>
      <span className="article-cover-category">
        {story.categories?.[0]?.name || "News"}
      </span>
    </div>
  );
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;

  const story = await getEnglishArticle(slug);

  if (!story) {
    notFound();
  }

  const canonical = SITE + "/en/post/" + story.id;
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: story.title,
    description: story.summary || undefined,
    inLanguage: "en",
    image: imageUrl(story) ? [imageUrl(story)] : undefined,
    datePublished: validDate(story.published_at),
    dateModified: validDate(story.updated_at) || validDate(story.published_at),
    author: { "@type": story.author && story.author !== "Khulaasaa" ? "Person" : "Organization", name: story.author || "Khulaasaa" },
    publisher: { "@type": "NewsMediaOrganization", "@id": SITE + "/#publisher", name: "Khulaasaa", url: SITE, logo: { "@type": "ImageObject", url: LOGO } },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    articleSection: story.categories?.[0]?.name,
  };
  const [allArticles, dhivehiVersion] = await Promise.all([getEnglishArticles(20).catch(() => []), getDhivehiVersion(story.id)]);

  const primaryCategory =
    story.categories?.[0]?.name || "News";

  const related = allArticles
    .filter(
      (item) =>
        item.id !== story.id &&
        item.categories?.some(
          (category) =>
            category.name === primaryCategory
        )
    )
    .slice(0, 3);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <ArticleDesktopHeader />
      <main className="article-page">
        <div className="container article-container">

          <header className="article-site-header article-mobile-header">
            <div className="home-mobile-topbar">

              <EnglishDimToggle className="home-mobile-dim" />

              <a
                href="/en"
                className="home-mobile-logo-link"
                aria-label="Khulaasaa English home"
              >
                <img
                  src="https://khulaasaa-english.vercel.app/logo.png"
                  alt="Khulaasaa"
                  className="home-mobile-logo"
                />
              </a>

              <details className="home-mobile-sections">
                <summary aria-label="Open sections">
                  ☰
                </summary>

                <nav>
                  <a href="/en">Home</a>
                  <a href="/en/latest-news">Latest News</a>
                  <a href="/en/world">World News</a>
                  <a href="/en/reports">Reports</a>
                  <a href="/en/business">Business</a>
                  <a href="/en/sports">Sports</a>
                  <a href="/en/local">Local</a>
                  <a href="/en/gallery">Gallery</a>

                  <a
                    href="https://www.khulaasaa.com/"
                    className="home-mobile-dhivehi"
                  >
                    Dhivehi edition ↗
                  </a>
                </nav>
              </details>

            </div>
          </header>

          <nav className="article-navigation" aria-label="Article navigation">
            <ArticleBackLink />
            {dhivehiVersion && (
              <a className="article-language-link" href={dhivehiVersion} hrefLang="dv" lang="en" dir="ltr">
                Dhivehi version <span aria-hidden="true">↗</span>
              </a>
            )}
          </nav>

          <article className="article-main">

            <div className="article-heading">
              <span className="eyebrow">
                {primaryCategory}
              </span>

              <h1>{story.title}</h1>

              {story.summary && (
                <p className="article-summary">
                  {story.summary}
                </p>
              )}

              <div className="article-meta article-meta-share">
                <div className="article-meta-details">
                  <span>
                    By {story.author || "Khulaasaa"}
                  </span>

                  <span aria-hidden="true">•</span>

                  <PublishedTime
                    publishedAt={story.published_at}
                  />
                </div>

                <ArticleShareButton title={story.title} />
              </div>
            </div>

            <StoryVisual story={story} />

            {story.image_caption && (
              <p className="article-image-caption">
                {story.image_caption}
              </p>
            )}

            <ArticleBody html={story.content} />

            <section className="article-engagement">
              <ArticleReactions articleId={story.id} />

              <ArticleComments
                articleId={story.id}
                initialComments={story.comments || []}
              />
            </section>

            {related.length > 0 && (
              <section className="article-related">
                <div className="section-heading">
                  <h2>
                    Related Stories<span>.</span>
                  </h2>
                </div>

                <div className="article-related-list">
                  {related.map((item) => (
                    <a
                      href={`/en/post/${item.id}`}
                      className="article-related-item"
                      key={item.id}
                    >
                      <div className="article-related-thumb">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={
                              item.short_title ||
                              item.title
                            }
                          />
                        ) : (
                          <span>K.</span>
                        )}
                      </div>

                      <div className="article-related-copy">
                        <span className="eyebrow">
                          {item.categories?.[0]?.name || "News"}
                        </span>

                        <h3>
                          {item.short_title ||
                            item.title}
                        </h3>

                        <PublishedTime
                          publishedAt={
                            item.published_at
                          }
                        />
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )}

          </article>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}