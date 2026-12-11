// Curated topic filters over the 100 most recent published English stories.
// No fabricated categories or unrelated articles are used to fill empty pages.
export const topics = {
  weather: {name:"Maldives Weather", description:"Latest Maldives weather reporting, cyclone updates, severe weather warnings and local conditions covered by Khulaasaa.", pattern:/\b(cyclone|storm|weather|rainfall|monsoon|flood(?:ing|s|ed)?|meteorological|wind gusts?|met office|red alert|orange alert|white alert|rough seas)\b/i},
  tourism: {name:"Maldives Tourism", description:"Reporting on Maldives tourist arrivals, resorts, hospitality, tourism policy and travel industry developments.", pattern:/\b(tourism|tourists?|tourist arrivals|resorts?|guesthouses?|hospitality|visit maldives)\b/i},
  aviation: {name:"Maldives Aviation", description:"Reporting on Maldivian aviation, airports, airlines, flight operations and air transport developments.", pattern:/\b(aviation|airports?|airlines?|flights?|velana|air traffic|runway|seaplane|aircraft)\b/i},
};
export function topicArticles(slug, articles) {
  const topic = topics[slug];
  if (!topic) return [];
  const domestic = /\b(maldives|maldivian|male|malé|hulhumal[eé]|velana|kaani|atolls?)\b/i;
  const national = /^(news|local|national|business|economy|politics|report|reports)$/i;
  return [...new Map(articles.filter(a => {
    if (a?.language !== "en" || a?.status !== "published" || !Number.isSafeInteger(Number(a.id)) || Number(a.id)<=0) return false;
    const text = [a.title,a.short_title,a.summary].filter(Boolean).join(" ");
    return topic.pattern.test(text) && (domestic.test(text) || (a.categories || []).some(c => national.test(c.name || "")));
  }).map(a => [String(a.id), a])).values()];
}
