import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { Layout } from '../Layout'
import { PageHero } from '../components/pages/PageHero'
import { PAGE_HEROES } from '../lib/pageHeroes'
import { ResultsTunnel } from '../components/ResultsTunnel'
import { FlowGroup2 } from '../components/FlowGroup2'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Layout>
      <PageHero {...PAGE_HEROES.results} />
      <ResultsTunnel heading={false} />
      <FlowGroup2 />
    </Layout>
  </StrictMode>
)
