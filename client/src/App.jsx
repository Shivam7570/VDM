import { Routes, Route } from 'react-router-dom'
import './App.css'
import Home from './Component/Home'
import Navbar from './Component/Navbar'
import Footer from './Component/Footer'
import About from './Component/About'
import Blog from './Component/Blog'
import Contact from './Component/Contact'
import Service from './Component/Service'
import CaseStudies from './Component/CaseStudies'
import RequestAudit from './Component/RequestAudit'
import { AuditProvider } from './context/AuditContext'
import Serivice2 from './Component/Serivice2'
import GoldenCursor from './Component/GoldenCursor'
import AISolution from './Component/AISolution'
import ThreeDragonBackground from './Component/ThreeDragonBackground'
import PrivacyPolicy from './Component/PrivacyPolicy'
import DataDeletion from './Component/DataDeletion'
import Snowfall from './Component/Snowfall'

function App() {
  return (
    <AuditProvider>
      {/* Global 3D Scroll-Driven Dotted-Sphere-to-Dragon Background */}
      <ThreeDragonBackground />
      {/* Global Falling Snow Across Entire Website */}
      <Snowfall />
      {/* Custom Glowing Golden Cursor with Sparkling Trail */}
      <GoldenCursor />
      <div className="relative z-10 min-h-screen">
        <Navbar />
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
        <Footer />
      </div>
    </AuditProvider>
  )
}

export default App
