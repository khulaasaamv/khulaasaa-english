
"use client";

import { useState, useEffect, useRef } from "react";

const DEFAULT_ITEMS = [
  { name: "Home", href: "/en" },
  { name: "Latest News", href: "/en/latest-news" },
  { name: "World News", href: "/en/world" },
  { name: "Reports", href: "/en/reports" },
  { name: "Business", href: "/en/business" },
  { name: "Sports", href: "/en/sports" },
  { name: "Local", href: "/en/local" },
  { name: "Gallery", href: "/en/gallery" },
];

const LEGACY_PATHS = {
  news: "/en/local",
  local: "/en/local",
  national: "/en/local",
  report: "/en/reports",
  reports: "/en/reports",
  "world-news": "/en/world",
  world: "/en/world",
};

export default function EnglishCategoryNav({
  mobile = false,
  active = "",
}) {
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [expanded, setExpanded] = useState(null);
  const blocked = useRef(null);

  function closeMenu(href) {
    blocked.current = href;
    setExpanded(null);
  }

  useEffect(() => {
    function dismiss(e) {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "pointerdown" && e.target.closest(".kh-en-desktop-category, .kh-en-mobile-category")) return;
      setExpanded(null);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, []);

  useEffect(() => { setExpanded(null); }, [active]);

  useEffect(() => {
    let live = true;

    async function loadCategories() {
      try {
        const response = await fetch(
          "https://alpha.khulaasaa.com/api/english/categories?include_subcategories=1"
        );

        if (!response.ok) return;

        const data = await response.json();

        if (!Array.isArray(data)) return;

        const categories = data.map(category => ({
          ...category,

          href:
            LEGACY_PATHS[category.slug] ||
            `/en/${category.slug}`,

          children: Array.isArray(category.children)
            ? category.children.map(child => ({
                ...child,
                href: `/en/${child.slug}`
              }))
            : [],
        }));

        const merged = DEFAULT_ITEMS.map(item => {
          const match = categories.find(
            category => category.href === item.href
          );

          return match
            ? { ...match, ...item }
            : item;
        });

        const existing = new Set(
          merged.map(item => item.href)
        );

        const extra = categories.filter(
          category => !existing.has(category.href)
        );

        const gallery = merged.pop();

        if (live) {
          setItems([...merged, ...extra, gallery]);
        }
      } catch (error) {
        console.error(
          "English category navigation:", error
        );
      }
    }

    loadCategories();

    return () => {
      live = false;
    };
  }, []);

  return items.map(item => {
    const children = item.children || [];

    if (!children.length) {
      return (
        <a
          key={item.href}
          href={item.href}
          className={(active === item.href || (item.href !== "/en" && active.startsWith(item.href + "/")) || children.some(child => child.href === active)) ? "active" : ""}
        >
          {item.name}
        </a>
      );
    }

    return (
      <div
        key={item.href}
        className={
          mobile
            ? "kh-en-mobile-category"
            : "kh-en-desktop-category"
        }
      >
        <div className="kh-en-category-row">
          <a
            href={item.href}
            className={(active === item.href || (item.href !== "/en" && active.startsWith(item.href + "/")) || children.some(child => child.href === active)) ? "active" : ""}
          >
            {item.name}
          </a>

          <button
            type="button"
            aria-label={`Expand ${item.name}`}
            aria-expanded={expanded === item.href}
            onClick={() =>
              setExpanded(
                expanded === item.href ? null : item.href
              )
            }
            className="kh-en-category-toggle"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>

        <div
          className={`kh-en-category-children ${
            expanded === item.href ? "is-expanded" : ""
          }`}
        >
          {children.map(child => (
            <a key={child.id} href={child.href} onClick={() => closeMenu(item.href)}>
              {child.name}
            </a>
          ))}
        </div>
      </div>
    );
  });
}
