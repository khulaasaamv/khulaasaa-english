import SiteFooter from "../../components/SiteFooter";

export default function EditorialPolicyPage() {
  return (
    <>
      <main className="info-page">
        <div className="container info-page-inner">
          <a href="/en" className="info-back">← Home</a>

          <span className="eyebrow">POLICY</span>
          <h1>Editorial Policy<span>.</span></h1>

          <div className="info-content">
            <p className="info-intro">
              Khulaasaa is committed to reliable and responsible journalism.
            </p>

            <p>
              Our published policies cover verification, fairness, right of reply, corrections, source attribution and editorial accountability.
            </p>

            <a
              className="info-external-link"
              href="https://www.khulaasaa.com/editorial-standards"
            >
              Read Editorial Standards ↗
            </a>
            <p><a href="https://www.khulaasaa.com/code-of-ethics">Read our Code of Ethics</a></p>
            <p>For corrections or complaints, <a href="https://www.khulaasaa.com/contact">contact the newsroom</a>.</p>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}



export const metadata = {"title":"Editorial Policy","description":"Read Khulaasaa's published editorial standards, code of ethics and corrections contact information.","alternates":{"canonical":"/en/editorial-policy"}};
