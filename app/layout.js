import "./globals.css";

export const metadata = {
  metadataBase: new URL("https://www.khulaasaa.com"),
  title: { default: "Khulaasaa English | Maldives News", template: "%s | Khulaasaa" },
  description: "Latest Maldives news, politics, business, tourism, weather and international developments in English.",
  applicationName: "Khulaasaa",
  publisher: "Khulaasaa Media Private Limited",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};

const publisher = {
  "@context":"https://schema.org",
  "@type":"NewsMediaOrganization",
  "@id":"https://www.khulaasaa.com/#publisher",
  name:"Khulaasaa",
  legalName:"Khulaasaa Media Private Limited",
  alternateName:"ޚުލާޞާ",
  url:"https://www.khulaasaa.com",
  logo:"https://www.khulaasaa.com/assets/img/khulaasaa.png",
  ethicsPolicy:"https://www.khulaasaa.com/code-of-ethics",
  publishingPrinciples:"https://www.khulaasaa.com/editorial-standards",
  contactPoint:{"@type":"ContactPoint",contactType:"editorial inquiries and corrections",email:"info@khulaasaa.com"},
  sameAs:["https://www.facebook.com/khulaasaa","https://www.instagram.com/khulaasaanews","https://x.com/khulaasaanews","https://www.tiktok.com/@khulaasaa","https://youtube.com/@khulaasaa","https://t.me/khulaasaanews"]
};
export default function EnglishLayout({ children }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <script id="publisher-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(publisher).replace(/</g,"\\u003c")}} />
        {children}
      </body>
    </html>
  );
}


