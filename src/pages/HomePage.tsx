import {
  StudyProvider,
  SiteHeader,
  Hero,
  Journey,
  Method,
  Practice,
  CTA,
  Footer,
} from "@/components";
export default function Home() {
  return (
    <StudyProvider>
      <div className="site-v2">
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Method />
          <Journey />
          <Practice />
          <CTA />
        </main>
        <Footer />
      </div>
    </StudyProvider>
  );
}
