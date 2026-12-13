import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { Layout } from '../Layout'
import { HeroSection } from '../components/HeroSection'
import { ResultsTunnel } from '../components/ResultsTunnel'
import { ServicesSection } from '../components/ServicesSection'
import { FlowGroup1 } from '../components/FlowGroup1'
import { FounderLanyard } from '../components/FounderLanyard'
import { FAQSection } from '../components/FAQSection'
import { ContactSection } from '../components/ContactSection'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Layout showPreloader dark>
      <HeroSection />
      <ResultsTunnel cta={<a className="rt-all" href="/results/">See all results <span aria-hidden="true">→</span></a>} />
      <ServicesSection />
      <FlowGroup1 />
      <FounderLanyard />
      <FAQSection dark />
      <ContactSection />
    </Layout>
  </StrictMode>
)
