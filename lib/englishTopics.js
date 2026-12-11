// Topic display labels. Archive selection and pagination are performed by the public API.
export const topics = {
  weather: {name:"Maldives Weather", description:"Latest Maldives weather reporting, cyclone updates, severe weather warnings and local conditions covered by Khulaasaa.", pattern:/\b(cyclone|storm|weather|rainfall|monsoon|flood(?:ing|s|ed)?|meteorological|wind gusts?|met office|red alert|orange alert|white alert|rough seas)\b/i},
  tourism: {name:"Maldives Tourism", description:"Reporting on Maldives tourist arrivals, resorts, hospitality, tourism policy and travel industry developments.", pattern:/\b(tourism|tourists?|tourist arrivals|resorts?|guesthouses?|hospitality|visit maldives)\b/i},
  aviation: {name:"Maldives Aviation", description:"Reporting on Maldivian aviation, airports, airlines, flight operations and air transport developments.", pattern:/\b(aviation|airports?|airlines?|flights?|velana|air traffic|runway|seaplane|aircraft)\b/i},
};
