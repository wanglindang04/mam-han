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
import { SealCollection } from "@/components/landing/SealCollection";
import { StartBanner } from "@/components/landing/StartBanner";
import "@/styles/landing.css";

export default function Home() {
  return (
    <StudyProvider>
      <div className="site-v2 landing-island">
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Method />
          <StartBanner
            image="/art/scenes/cta-banner.webp"
            title="Bắt đầu học"
            highlight="tiếng Trung"
            note="Ba câu đầu tiên, không cần tài khoản."
            action="Học thử ngay"
          />
          <Journey />
          <SealCollection />
          <Practice />
          <CTA />
        </main>
        <Footer />
      </div>
    </StudyProvider>
  );
}
