import "./globals.css";

export const metadata = {
  metadataBase: new URL("https://www.khulaasaa.com"),
  title: { default: "Khulaasaa English | Maldives News", template: "%s | Khulaasaa" },
  description: "Latest Maldives news, politics, business, tourism, weather and international developments in English.",
  applicationName: "Khulaasaa",
  publisher: "Khulaasaa Media Private Limited",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};

export default function EnglishLayout({ children }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}


