import { Suspense, lazy } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

/* Lazy-loaded Pages */
const HomePage = lazy(() => import('@/pages/HomePage'));
const CatalogPage = lazy(() => import('@/pages/CatalogPage'));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
const TryOnPage = lazy(() => import('@/pages/TryOnPage'));
const CartPage = lazy(() => import('@/pages/CartPage'));
const WishlistPage = lazy(() => import('@/pages/WishlistPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/RegisterPage'));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('@/pages/OrderSuccessPage'));
const AccountPage = lazy(() => import('@/pages/AccountPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage'));

/* Loading Fallback */
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-neutral-400">Loading...</p>
      </div>
    </div>
  );
}

/* Layout with Header & Footer */
function MainLayout({ children }) {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <Suspense fallback={<PageLoader />}>
          {children}
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

/* Auth Layout (no header/footer) */
function AuthLayout({ children }) {
  return (
    <Suspense fallback={<PageLoader />}>
      {children}
    </Suspense>
  );
}

/* Fullscreen Layout (just header, no footer) */
function FullscreenLayout({ children }) {
  return (
    <Suspense fallback={<PageLoader />}>
      {children}
    </Suspense>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Main Routes */}
        <Route path="/" element={<MainLayout><HomePage /></MainLayout>} />
        <Route path="/eyeglasses" element={<MainLayout><CatalogPage category="eyeglasses" /></MainLayout>} />
        <Route path="/sunglasses" element={<MainLayout><CatalogPage category="sunglasses" /></MainLayout>} />
        <Route path="/contact-lenses" element={<MainLayout><CatalogPage category="contact-lenses" /></MainLayout>} />
        <Route path="/kids" element={<MainLayout><CatalogPage category="kids" /></MainLayout>} />
        <Route path="/search" element={<MainLayout><CatalogPage category="" /></MainLayout>} />
        <Route path="/product/:slug" element={<MainLayout><ProductDetailPage /></MainLayout>} />
        <Route path="/cart" element={<MainLayout><CartPage /></MainLayout>} />
        <Route path="/wishlist" element={<MainLayout><WishlistPage /></MainLayout>} />
        <Route path="/checkout" element={<MainLayout><CheckoutPage /></MainLayout>} />
        <Route path="/order-success" element={<FullscreenLayout><OrderSuccessPage /></FullscreenLayout>} />

        {/* Virtual Try-On */}
        <Route path="/try-on" element={<FullscreenLayout><TryOnPage /></FullscreenLayout>} />

        {/* Auth Routes */}
        <Route path="/login" element={<AuthLayout><LoginPage /></AuthLayout>} />
        <Route path="/register" element={<AuthLayout><RegisterPage /></AuthLayout>} />
        <Route path="/account" element={<MainLayout><AccountPage /></MainLayout>} />
        <Route path="/forgot-password" element={<AuthLayout><ForgotPasswordPage /></AuthLayout>} />

        {/* Static Pages */}
        <Route path="/about" element={
          <MainLayout>
            <div className="container-vk py-20 text-center">
              <h1 className="font-display text-4xl font-bold text-accent mb-4">About VisionKart</h1>
              <p className="text-neutral-500 max-w-2xl mx-auto">
                VisionKart is India's leading premium eyewear e-commerce platform, 
                revolutionizing how people shop for glasses with AI-powered virtual try-on technology. 
                Founded with a mission to make premium eyewear accessible to everyone.
              </p>
            </div>
          </MainLayout>
        } />
        <Route path="/contact" element={
          <MainLayout>
            <div className="container-vk py-20 text-center">
              <h1 className="font-display text-4xl font-bold text-accent mb-4">Contact Us</h1>
              <p className="text-neutral-500 mb-8">We'd love to hear from you</p>
              <div className="max-w-md mx-auto space-y-4">
                <input placeholder="Your Name" className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary" />
                <input placeholder="Email" className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary" />
                <textarea placeholder="Message" rows={4} className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary resize-none" />
                <button className="w-full py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors">Send Message</button>
              </div>
            </div>
          </MainLayout>
        } />
        <Route path="/faq" element={
          <MainLayout>
            <div className="container-vk py-20">
              <h1 className="font-display text-4xl font-bold text-accent mb-8 text-center">FAQ</h1>
              <div className="max-w-2xl mx-auto space-y-4">
                {[
                  { q: 'How does the virtual try-on work?', a: 'Our AI-powered virtual try-on uses MediaPipe Face Mesh to detect 468 facial landmarks and overlay glasses in real-time through your webcam.' },
                  { q: 'What is the return policy?', a: 'We offer a 14-day hassle-free return and exchange policy on all products.' },
                  { q: 'How long does delivery take?', a: 'Standard delivery takes 5-7 business days. Express delivery is available for 2-3 business days.' },
                  { q: 'Do you offer prescription lenses?', a: 'Yes, all our eyeglasses can be fitted with prescription lenses. You can upload your prescription during checkout.' },
                  { q: 'Are your products covered by warranty?', a: 'All eyeglasses come with a 1-year warranty against manufacturing defects.' },
                ].map((faq, i) => (
                  <details key={i} className="bg-white p-5 rounded-xl border border-neutral-100 group">
                    <summary className="font-semibold text-accent cursor-pointer list-none flex items-center justify-between">
                      {faq.q}
                      <span className="text-neutral-400 group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <p className="text-sm text-neutral-500 mt-3 leading-relaxed">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </MainLayout>
        } />
        <Route path="/stores" element={
          <MainLayout>
            <div className="container-vk py-20 text-center">
              <h1 className="font-display text-4xl font-bold text-accent mb-4">Store Locator</h1>
              <p className="text-neutral-500 mb-8">Find a VisionKart store near you</p>
              <div className="max-w-3xl mx-auto h-96 bg-neutral-100 rounded-2xl flex items-center justify-center">
                <p className="text-neutral-400">🗺️ Interactive Map — Coming Soon</p>
              </div>
            </div>
          </MainLayout>
        } />
        <Route path="/terms" element={
          <MainLayout>
            <div className="container-vk py-20 max-w-3xl mx-auto">
              <h1 className="font-display text-4xl font-bold text-accent mb-8">Terms of Service</h1>
              <div className="prose prose-neutral text-sm text-neutral-600 space-y-4">
                <p>These terms of service outline the rules and regulations for the use of VisionKart's website.</p>
                <h2 className="font-display text-lg font-bold text-accent">License</h2>
                <p>Unless otherwise stated, VisionKart owns the intellectual property rights for all material on this website.</p>
                <h2 className="font-display text-lg font-bold text-accent">User Accounts</h2>
                <p>When you create an account with us, you must provide accurate and complete information.</p>
                <h2 className="font-display text-lg font-bold text-accent">Products & Services</h2>
                <p>All products are subject to availability. We reserve the right to discontinue any product at any time.</p>
              </div>
            </div>
          </MainLayout>
        } />
        <Route path="/privacy" element={
          <MainLayout>
            <div className="container-vk py-20 max-w-3xl mx-auto">
              <h1 className="font-display text-4xl font-bold text-accent mb-8">Privacy Policy</h1>
              <div className="prose prose-neutral text-sm text-neutral-600 space-y-4">
                <p>Your privacy is important to us. This policy explains how we collect, use, and protect your data.</p>
                <h2 className="font-display text-lg font-bold text-accent">Information We Collect</h2>
                <p>We collect personal information when you register, place orders, or interact with our services.</p>
                <h2 className="font-display text-lg font-bold text-accent">How We Use Your Data</h2>
                <p>We use your data to process orders, improve our services, and send relevant communications.</p>
              </div>
            </div>
          </MainLayout>
        } />

        {/* 404 */}
        <Route path="*" element={
          <MainLayout>
            <div className="min-h-[60vh] flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl font-display font-bold text-neutral-100 mb-4">404</div>
                <h1 className="font-display text-2xl font-bold text-accent mb-2">Page Not Found</h1>
                <p className="text-neutral-500 mb-6">The page you're looking for doesn't exist.</p>
                <Link to="/" className="px-8 py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors">
                  Go Home
                </Link>
              </div>
            </div>
          </MainLayout>
        } />
      </Routes>
    </AnimatePresence>
  );
}
