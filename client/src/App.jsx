import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import './App.css'
import Home from './Component/Home'
import Navbar from './Component/Navbar'
import Footer from './Component/Footer'
import { AuditProvider } from './context/AuditContext'
import ScrollStoryScene from './Component/ScrollStoryScene'
import NewYearCelebration from './Component/NewYearCelebration'

const About = lazy(() => import('./Component/About'))
const Blog = lazy(() => import('./Component/Blog'))
const Contact = lazy(() => import('./Component/Contact'))
const Service = lazy(() => import('./Component/Service'))
const CaseStudies = lazy(() => import('./Component/CaseStudies'))
const RequestAudit = lazy(() => import('./Component/RequestAudit'))
const Serivice2 = lazy(() => import('./Component/Serivice2'))
const AISolution = lazy(() => import('./Component/AISolution'))
const PrivacyPolicy = lazy(() => import('./Component/PrivacyPolicy'))
const DataDeletion = lazy(() => import('./Component/DataDeletion'))

function App() {
  return (
    <AuditProvider>
      <ScrollStoryScene />
      <NewYearCelebration />
      <div className="relative z-10 min-h-screen">
        <Navbar />
        <Suspense fallback={<div className="min-h-screen" aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/real-state" element={<Service />} />
            <Route path="/case-studies" element={<CaseStudies />} />
            <Route path="/request-audit" element={<RequestAudit />} />
            <Route path="/service" element={<Serivice2 />} />
            <Route path="/ai-solution" element={<AISolution />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/data-deletion" element={<DataDeletion />} />
          </Routes>
        </Suspense>
        <Footer />
      </div>
    </AuditProvider>
  )
}

export default App
