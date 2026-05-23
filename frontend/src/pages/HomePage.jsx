import { useState, useRef, useEffect } from 'react';
import heroBg1 from '@/assets/kohli.png';
import heroBg2 from '@/assets/summer_glasses.png';
import heroBg3 from '@/assets/vision_kart_spects.png';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { HiChevronLeft, HiChevronRight, HiArrowRight } from 'react-icons/hi';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { getFeaturedProducts, getNewArrivals, getTrendingProducts } from '@/data/products';
import ProductCard from '@/components/product/ProductCard';

/* ── Hero Slides — images only, no overlay text ── */
const HERO_SLIDES = [
  { id: 1, bg: heroBg1 },
  { id: 2, bg: heroBg2 },
  { id: 3, bg: heroBg3 },
];

/* ── Top Categories (using REAL product images) ── */
const TOP_CATEGORIES = [
  {
    label: 'Eyeglasses',
    href: '/eyeglasses',
    img: '/products/r2.png',
    gradient: 'linear-gradient(135deg, #f0f4ff 0%, #dbe4ff 100%)',
  },
  {
    label: 'Sunglasses',
    href: '/sunglasses',
    img: '/products/s7.png',
    gradient: 'linear-gradient(135deg, #fff8e1 0%, #ffe0b2 100%)',
  },
  {
    label: 'Special Power',
    href: '/eyeglasses?type=power',
    img: '/products/specs1.png',
    gradient: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
  },
  {
    label: 'Contact Lenses',
    href: '/contact-lenses',
    img: '/products/r5.png',
    gradient: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
  },
  {
    label: 'Kids Glasses',
    href: '/kids',
    img: '/products/r3.png',
    gradient: 'linear-gradient(135deg, #fce4ec 0%, #f8bbd0 100%)',
  },
  {
    label: 'Sale',
    href: '/eyeglasses?sort=discount',
    img: '/products/r7.png',
    badge: '60% OFF',
    gradient: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
  },
];

/* ── Inline SVG Frame Shape Icons ── */
function RectangleIcon() {
  return (
    <svg width="60" height="28" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="4" width="22" height="18" rx="4" stroke="#333" strokeWidth="2" fill="none" />
      <rect x="36" y="4" width="22" height="18" rx="4" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M24 13 Q30 9 36 13" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <line x1="2" y1="13" x2="0" y2="11" stroke="#333" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="58" y1="13" x2="60" y2="11" stroke="#333" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CatEyeIcon() {
  return (
    <svg width="60" height="28" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 18 Q3 6 14 4 Q24 2 24 14 Q24 22 14 22 Q3 22 3 18Z" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M57 18 Q57 6 46 4 Q36 2 36 14 Q36 22 46 22 Q57 22 57 18Z" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M24 12 Q30 8 36 12" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function AviatorIcon() {
  return (
    <svg width="60" height="30" viewBox="0 0 60 30" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 10 Q3 4 13 4 Q23 4 24 10 Q25 18 18 22 Q8 24 4 18 Q3 16 3 10Z" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M57 10 Q57 4 47 4 Q37 4 36 10 Q35 18 42 22 Q52 24 56 18 Q57 16 57 10Z" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M24 9 Q30 5 36 9" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function GeometricIcon() {
  return (
    <svg width="60" height="28" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="13,3 24,8 24,18 13,23 3,18 3,8" stroke="#333" strokeWidth="2" fill="none" />
      <polygon points="47,3 58,8 58,18 47,23 37,18 37,8" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M24 13 Q30 9 37 13" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function RoundIcon() {
  return (
    <svg width="60" height="28" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="13" cy="14" r="11" stroke="#333" strokeWidth="2" fill="none" />
      <circle cx="47" cy="14" r="11" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M24 12 Q30 7 36 12" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function ClubmasterIcon() {
  return (
    <svg width="60" height="28" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 6 L24 6" stroke="#333" strokeWidth="3" strokeLinecap="round" />
      <path d="M36 6 L58 6" stroke="#333" strokeWidth="3" strokeLinecap="round" />
      <rect x="2" y="6" width="22" height="16" rx="8" stroke="#333" strokeWidth="1.8" fill="none" />
      <rect x="36" y="6" width="22" height="16" rx="8" stroke="#333" strokeWidth="1.8" fill="none" />
      <path d="M24 12 Q30 8 36 12" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function SquareIcon() {
  return (
    <svg width="60" height="28" viewBox="0 0 60 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="3" width="21" height="21" rx="2" stroke="#333" strokeWidth="2" fill="none" />
      <rect x="37" y="3" width="21" height="21" rx="2" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M23 13 Q30 9 37 13" stroke="#333" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ── Frame Shapes with SVG icons ── */
const SHAPES = [
  { label: 'Rectangle', Icon: RectangleIcon, href: '/eyeglasses?shape=rectangle' },
  { label: 'Cat Eye', Icon: CatEyeIcon, href: '/eyeglasses?shape=cat-eye' },
  { label: 'Aviator', Icon: AviatorIcon, href: '/eyeglasses?shape=aviator' },
  { label: 'Geometric', Icon: GeometricIcon, href: '/eyeglasses?shape=geometric' },
  { label: 'Round', Icon: RoundIcon, href: '/eyeglasses?shape=round' },
  { label: 'Clubmaster', Icon: ClubmasterIcon, href: '/eyeglasses?shape=wayfarer' },
  { label: 'Square', Icon: SquareIcon, href: '/eyeglasses?shape=square' },
];

/* ── Trending Editorial Cards (using real product images) ── */
const TRENDING = [
  {
    label: 'Classic Collection',
    sub: 'Timeless frames for everyday elegance',
    img: '/products/r6.png',
    href: '/eyeglasses?sort=popular',
    gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
    accent: '#4fc3f7',
  },
  {
    label: 'Summer Shades',
    sub: 'Bold sunglasses for the season',
    img: '/products/s8.png',
    href: '/sunglasses',
    gradient: 'linear-gradient(135deg, #0d2137 0%, #1a3a5c 100%)',
    accent: '#ffb74d',
  },
  {
    label: 'New Arrivals',
    sub: 'Fresh designs just dropped',
    img: '/products/specs3.png',
    href: '/eyeglasses?sort=newest',
    gradient: 'linear-gradient(135deg, #1b1b2f 0%, #2d2d44 100%)',
    accent: '#ce93d8',
  },
  {
    label: 'Premium Picks',
    sub: 'Handcrafted luxury frames',
    img: '/products/r8.png',
    href: '/kids',
    gradient: 'linear-gradient(135deg, #1a2332 0%, #2c3e50 100%)',
    accent: '#81c784',
  },
];

export default function HomePage() {
  const featured = getFeaturedProducts().slice(0, 8);
  const newArrivals = getNewArrivals().slice(0, 8);
  const trending = getTrendingProducts().slice(0, 8);

  return (
    <>
      <Helmet>
        <title>VisionKart — Buy Eyeglasses, Sunglasses Online | AI Try-On</title>
        <meta name="description" content="Shop premium eyeglasses & sunglasses online at VisionKart. Best prices, 1400+ frame styles, free shipping on orders above ₹1500." />
      </Helmet>

      {/* ══ HERO CAROUSEL ══ */}
      <section className="relative">
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          autoplay={{ delay: 4500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation={{
            prevEl: '.hero-prev',
            nextEl: '.hero-next',
          }}
          loop
          className="w-full"
          style={{ height: 'clamp(280px, 45vw, 520px)' }}
        >
          {HERO_SLIDES.map(slide => (
            <SwiperSlide key={slide.id}>
              <div className="h-full overflow-hidden">
                <img
                  src={slide.bg}
                  alt=""
                  className="w-full h-full object-cover"
                  loading={slide.id === 1 ? 'eager' : 'lazy'}
                />
              </div>
            </SwiperSlide>
          ))}
          <button className="hero-prev lk-arrow left-3"><HiChevronLeft className="w-5 h-5" /></button>
          <button className="hero-next lk-arrow right-3"><HiChevronRight className="w-5 h-5" /></button>
        </Swiper>
      </section>

      {/* ══ TOP CATEGORIES ══ */}
      <section className="vk-categories-section">
        <div className="lk-container">
          <div className="vk-section-header">
            <h2 className="vk-section-title">Top Categories</h2>
            <div className="vk-section-line"></div>
          </div>
          <div className="vk-categories-grid">
            {TOP_CATEGORIES.map((cat, i) => (
              <Link key={cat.label} to={cat.href} className="vk-category-card group">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="vk-category-card-inner"
                  style={{ background: cat.gradient }}
                >
                  <div className="vk-category-img-wrap">
                    <img
                      src={cat.img}
                      alt={cat.label}
                      className="vk-category-img"
                      loading="lazy"
                    />
                  </div>
                  {cat.badge && (
                    <div className="vk-category-badge">{cat.badge}</div>
                  )}
                </motion.div>
                <span className="vk-category-label">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FREE LENS BANNER ══ */}
      <section className="vk-promo-banner">
        <div className="lk-container">
          <div className="vk-promo-inner">
            <div className="vk-promo-content">
              <span className="vk-promo-eyebrow">Limited Time Offer</span>
              <h2 className="vk-promo-title">FREE LENS<br />REPLACEMENT</h2>
              <p className="vk-promo-sub">*Fitting charges apply | Applicable on premium anti-glare lenses</p>
            </div>
            <Link to="/eyeglasses" className="vk-promo-cta">
              Shop Now
              <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ══ FRAME SHAPES — Eyeglasses ══ */}
      <section className="vk-shapes-section">
        <div className="lk-container">
          <div className="vk-section-header">
            <h2 className="vk-section-title">Get the perfect shape — Eyeglasses</h2>
            <div className="vk-section-line"></div>
          </div>
          <div className="vk-shapes-grid">
            {SHAPES.map((shape, i) => (
              <Link key={shape.label} to={shape.href} className="vk-shape-item group">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.06 }}
                  className="vk-shape-circle"
                >
                  <shape.Icon />
                </motion.div>
                <span className="vk-shape-label">{shape.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TRENDING EDITORIAL ══ */}
      <section className="vk-trending-section">
        <div className="lk-container">
          <div className="vk-section-header">
            <h2 className="vk-section-title">#Trending at VisionKart</h2>
            <div className="vk-section-line"></div>
          </div>
          <div className="vk-trending-grid">
            {TRENDING.map((item, i) => (
              <Link key={i} to={item.href} className="vk-trending-card group">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                  className="vk-trending-card-inner"
                  style={{ background: item.gradient }}
                >
                  <div className="vk-trending-img-wrap">
                    <img
                      src={item.img}
                      alt={item.label}
                      className="vk-trending-img"
                      loading="lazy"
                    />
                  </div>
                  <div className="vk-trending-text">
                    <span className="vk-trending-accent" style={{ color: item.accent }}>●</span>
                    <p className="vk-trending-label">{item.label}</p>
                    <p className="vk-trending-sub">{item.sub}</p>
                    <span className="vk-trending-cta" style={{ color: item.accent }}>
                      Shop Now <HiArrowRight className="inline w-3 h-3" />
                    </span>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FRAME SHAPES — SUNGLASSES ══ */}
      <section className="vk-shapes-section" style={{ background: '#fafafa' }}>
        <div className="lk-container">
          <div className="vk-section-header">
            <h2 className="vk-section-title">Get the perfect shape — Sunglasses</h2>
            <div className="vk-section-line"></div>
          </div>
          <div className="vk-shapes-grid">
            {SHAPES.map((shape, i) => (
              <Link key={shape.label} to={`/sunglasses?shape=${shape.href.split('=')[1]}`} className="vk-shape-item group">
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.06 }}
                  className="vk-shape-circle"
                >
                  <shape.Icon />
                </motion.div>
                <span className="vk-shape-label">{shape.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURED PRODUCTS ══ */}
      <section className="bg-white py-10">
        <div className="lk-container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[20px] font-bold text-gray-800">Featured Eyeglasses</h2>
            <Link to="/eyeglasses" className="text-[13px] text-[#003399] font-semibold flex items-center gap-1 hover:underline">
              View All <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ NEW ARRIVALS ══ */}
      <section className="bg-gray-50 py-10">
        <div className="lk-container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[20px] font-bold text-gray-800">New Arrivals</h2>
            <Link to="/eyeglasses?sort=newest" className="text-[13px] text-[#003399] font-semibold flex items-center gap-1 hover:underline">
              View All <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {newArrivals.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ VIRTUAL TRY-ON BANNER ══ */}
      <section className="vk-tryon-banner">
        <div className="lk-container" style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
          <p className="vk-tryon-eyebrow">AI-Powered</p>
          <h2 className="vk-tryon-title">Virtual Try-On</h2>
          <p className="vk-tryon-desc">
            Use your camera to try any frame instantly. 468 facial landmark points for the perfect fit.
          </p>
          <Link to="/try-on" className="vk-tryon-cta">
            Try AR — Free
          </Link>
        </div>
      </section>

      {/* ══ TRENDING NOW ══ */}
      <section className="bg-white py-10">
        <div className="lk-container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[20px] font-bold text-gray-800">Trending Now</h2>
            <Link to="/eyeglasses?sort=popular" className="text-[13px] text-[#003399] font-semibold flex items-center gap-1 hover:underline">
              View All <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {trending.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ TRUST BAR ══ */}
      <section className="vk-trust-bar">
        <div className="lk-container">
          <div className="vk-trust-grid">
            {[
              { icon: '🚚', title: 'Free Shipping', desc: 'On orders above ₹1,500' },
              { icon: '↩️', title: '14-Day Returns', desc: 'Easy returns & exchanges' },
              { icon: '🛡️', title: '1 Year Warranty', desc: 'On all eyeglasses' },
              { icon: '💬', title: '24/7 Support', desc: 'Expert eye care advice' },
            ].map((item, i) => (
              <div key={i} className="vk-trust-item">
                <span className="vk-trust-icon">{item.icon}</span>
                <div>
                  <p className="vk-trust-title">{item.title}</p>
                  <p className="vk-trust-desc">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
