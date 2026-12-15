import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Contact from './pages/Contact'
import Home from './pages/Home'
import { About, FaqPage, HowItWorks, Industries, NotFound, Services } from './pages/InfoPages'
import { Privacy, ShippingPolicy, Terms } from './pages/Legal'
import Track from './pages/Track'

// The dashboard (and the Supabase admin code) only downloads when someone opens /admin.
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="industries" element={<Industries />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="shipping-policy" element={<ShippingPolicy />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="contact" element={<Contact />} />
          <Route path="track" element={<Track />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="admin/*"
          element={
            <Suspense fallback={<div className="p-10 text-center text-muted">Loading dashboard…</div>}>
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
