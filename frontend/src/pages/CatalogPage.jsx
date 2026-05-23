import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AnimatePresence, motion } from 'framer-motion';
import { HiChevronDown, HiChevronUp, HiX, HiArrowLeft, HiAdjustments } from 'react-icons/hi';

import ProductCard from '@/components/product/ProductCard';
import { products as STATIC_PRODUCTS } from '@/data/products';


/* ─── Warby Parker style accordion section ─── */
function AccordionSection({ title, badge, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-200 last:border-0">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center justify-between w-full py-4 text-[15px] text-[#1a1a1a] hover:text-gray-600 transition-colors"
        style={{ fontFamily: '"DM Sans", sans-serif', fontWeight: 600, letterSpacing: '0.01em' }}
      >
        <span className="flex items-center gap-2">
          {title}
          {badge > 0 && (
            <span className="w-5 h-5 rounded-full bg-gray-200 text-gray-700 text-[11px] font-bold flex items-center justify-center">
              {badge}
            </span>
          )}
        </span>
        {open
          ? <HiChevronUp className="w-4 h-4 text-gray-400" />
          : <HiChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            <div className="pb-4 space-y-3">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Radio row ─── */
function RadioRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div
        onClick={onChange}
        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all
          ${checked ? 'border-gray-900 bg-gray-900' : 'border-gray-300 group-hover:border-gray-500'}`}
      >
        {checked && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
      </div>
      <span className="text-[14px] text-gray-700 group-hover:text-gray-900 transition-colors" style={{ fontFamily: '"DM Sans", sans-serif' }}>{label}</span>
    </label>
  );
}

/* ─── Checkbox row ─── */
function CheckRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <div
        onClick={onChange}
        className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all
          ${checked ? 'border-gray-900 bg-gray-900' : 'border-gray-300 group-hover:border-gray-500'}`}
      >
        {checked && (
          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 12 12">
            <path d="M10 3L5 8.5 2 5.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <span className="text-[14px] text-gray-700 group-hover:text-gray-900 transition-colors" style={{ fontFamily: '"DM Sans", sans-serif' }}>{label}</span>
    </label>
  );
}

/* ─── Constants ─── */
const PRICE_RANGES = [
  { label: 'Under ₹1,000', min: null, max: 1000 },
  { label: '₹1,000 – ₹2,000', min: 1000, max: 2000 },
  { label: '₹2,000 – ₹5,000', min: 2000, max: 5000 },
  { label: '₹5,000 and above', min: 5000, max: null },
];
const GENDERS = ['Men', 'Women', 'Unisex'];
const SHAPES = ['Rectangle', 'Square', 'Round', 'Cat Eye', 'Geometric', 'Aviator', 'Wayfarer', 'Oval'];
const FRAME_WIDTHS = ['Extra Narrow', 'Narrow', 'Medium', 'Wide', 'Extra Wide'];
const COLORS = [
  { label: 'Black', hex: '#1a1a1a' },
  { label: 'Crystal', hex: '#d6e4f0' },
  { label: 'Tortoise', hex: '#8B4513' },
  { label: 'Blue', hex: '#1a3a8f' },
  { label: 'Gold', hex: '#D4AF37' },
  { label: 'Silver', hex: '#C0C0C0' },
  { label: 'Rose Gold', hex: '#B76E79' },
  { label: 'Brown', hex: '#7B4F2E' },
];
const MATERIALS = ['Acetate', 'Metal', 'Titanium', 'TR90', 'Wood', 'Mixed'];
const PRESCRIPTIONS = ['Single Vision', 'Progressive', 'Non-Prescription', 'Readers'];
const FEATURES = ['Blue Light Blocking', 'Polarized', 'UV Protection', 'Photochromic', 'Anti-Reflective'];
const NOSE_BRIDGES = ['Low', 'Medium', 'High', 'Adjustable Nose Pads'];

const SORT_OPTIONS = [
  { value: 'popular', label: 'Featured' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

const CATALOG_TABS = [
  { label: 'Classic', icon: '👓', value: 'classic' },
  { label: 'Premium', icon: '✨', value: 'premium' },
  { label: 'On Sale', icon: '🏷️', value: 'sale' },
];

export default function CatalogPage({ category = 'eyeglasses' }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('classic');
  const [page, setPage] = useState(1);
  const perPage = 12;

  const filters = useMemo(() => ({
    category,
    gender: searchParams.get('gender') || '',
    shape: searchParams.get('shape') || '',
    material: searchParams.get('material') || '',
    color: searchParams.get('color') || '',
    brand: searchParams.get('brand') || '',
    size: searchParams.get('size') || '',
    minPrice: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')) : null,
    maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')) : null,
    sort: searchParams.get('sort') || 'popular',
    search: searchParams.get('q') || '',
  }), [searchParams, category]);

  const [paginatedProducts, setPaginatedProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (filters.category) queryParams.set('category', filters.category);
        if (filters.search) queryParams.set('search', filters.search);
        if (filters.sort) queryParams.set('sort', filters.sort);
        if (filters.gender) queryParams.set('gender', filters.gender);
        if (filters.shape) queryParams.set('shape', filters.shape);
        if (filters.material) queryParams.set('material', filters.material);
        if (filters.color) queryParams.set('color', filters.color);
        if (filters.brand) queryParams.set('brand', filters.brand);
        if (filters.minPrice) queryParams.set('min_price', filters.minPrice);
        if (filters.maxPrice) queryParams.set('max_price', filters.maxPrice);
        if (activeTab === 'premium') queryParams.set('min_price', 3000);
        queryParams.set('page', page);
        queryParams.set('per_page', perPage);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);

        let fetched = [];
        let total = 0;
        try {
          const res = await fetch(`http://127.0.0.1:8000/api/v1/products?${queryParams.toString()}`, { signal: controller.signal });
          clearTimeout(timeout);
          if (res.ok) {
            const data = await res.json();
            fetched = (data.data || []).map(p => ({
              ...p,
              id: p.sku || p._id || p.id,
              thumbnail: p.primary_image?.url || '/products/r1.png',
              discount: p.discount_percent || 0,
              category: p.category?.slug || filters.category,
            }));
            total = data.meta?.total || fetched.length;
            
            if (total === 0) {
              throw new Error('No products returned from API, using fallback static data');
            }
          } else {
            throw new Error('API error');
          }
        } catch {
          // ── Fallback: use static products from products.js (slugs work on detail page) ──
          clearTimeout(timeout);
          let mock = STATIC_PRODUCTS.map(p => ({
            ...p,
            id: p.id,
            thumbnail: p.thumbnail,
            discount: p.discount || 0,
            frame_shape: p.shape,
            frame_material: p.material,
            frame_color: p.color,
            gender: p.gender?.toLowerCase(),
          }));
          if (filters.category) mock = mock.filter(p => p.category === filters.category);
          if (filters.gender) mock = mock.filter(p => p.gender === filters.gender.toLowerCase());
          if (filters.shape) mock = mock.filter(p => (p.shape || '').toLowerCase() === filters.shape.toLowerCase());
          if (filters.material) mock = mock.filter(p => (p.material || '').toLowerCase() === filters.material.toLowerCase());
          if (filters.color) mock = mock.filter(p => (p.color || '').toLowerCase() === filters.color.toLowerCase());
          if (filters.search) {
            const q = filters.search.toLowerCase();
            mock = mock.filter(p => p.name.toLowerCase().includes(q) || p.category.includes(q));
          }
          if (filters.minPrice) mock = mock.filter(p => p.price >= filters.minPrice);
          if (filters.maxPrice) mock = mock.filter(p => p.price <= filters.maxPrice);
          if (activeTab === 'premium') mock = mock.filter(p => p.price >= 3000);
          total = mock.length;
          const start = (page - 1) * perPage;
          fetched = mock.slice(start, start + perPage);
        }

        if (activeTab === 'sale') fetched = fetched.filter(p => (p.discount || 0) > 0);

        setPaginatedProducts(fetched);
        setTotalCount(total);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [filters, page, activeTab]);

  const totalPages = Math.ceil(totalCount / perPage);
  const allFiltered = { length: totalCount };

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    setSearchParams(params);
    setPage(1);
  };

  const clearAll = () => { setSearchParams(new URLSearchParams()); setPage(1); };

  // Count active filters for badge
  const activeFilterCount = [
    filters.gender, filters.shape, filters.material, filters.color,
    filters.brand, filters.size, filters.minPrice,
  ].filter(Boolean).length;

  const categoryTitles = {
    eyeglasses: 'Eyeglasses',
    sunglasses: 'Sunglasses',
    'contact-lenses': 'Contact Lenses',
    kids: 'Kids Glasses',
  };
  const title = categoryTitles[category] || 'All Products';

  /* ─── Warby Parker Sidebar ─── */
  const Sidebar = () => (
    <div className="text-sm">

      {/* Back nav (Warby Parker has "< Eyeglasses") */}
      {filters.shape && (
        <button
          onClick={() => updateFilter('shape', '')}
          className="flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-gray-900 mb-4 transition-colors"
        >
          <HiArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
      )}

      {/* Read more / style quiz */}
      <div className="mb-4 pb-5 border-b border-gray-200">
        <p className="text-[14px] text-gray-600 leading-relaxed" style={{ fontFamily: '"DM Sans", sans-serif' }}>
          {allFiltered.length} frames available
        </p>
        <button className="text-[14px] text-gray-900 font-medium underline mt-2 hover:text-[#003399] transition-colors" style={{ fontFamily: '"DM Sans", sans-serif' }}>
          Start with a style quiz &rsaquo;
        </button>
      </div>

      {/* Shop by */}
      <AccordionSection title="Shop by" defaultOpen>
        <div className="flex flex-wrap gap-2">
          {['Best Sellers', 'New Arrivals', 'On Sale'].map(tag => (
            <button
              key={tag}
              className="px-4 py-2 text-[13px] border border-gray-300 rounded-full hover:border-gray-900 transition-colors text-gray-800"
              style={{ fontFamily: '"DM Sans", sans-serif' }}
            >
              {tag}
            </button>
          ))}
        </div>
      </AccordionSection>

      {/* Shape */}
      <AccordionSection
        title="Shape"
        badge={filters.shape ? 1 : 0}
        defaultOpen
      >
        <div className="space-y-3">
          {SHAPES.map(s => (
            <CheckRow
              key={s}
              label={s}
              checked={filters.shape.toLowerCase() === s.toLowerCase()}
              onChange={() => updateFilter('shape',
                filters.shape.toLowerCase() === s.toLowerCase() ? '' : s.toLowerCase()
              )}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Gender */}
      <AccordionSection title="Gender" badge={filters.gender ? 1 : 0}>
        <div className="space-y-3">
          {GENDERS.map(g => (
            <RadioRow
              key={g}
              label={g}
              checked={filters.gender.toLowerCase() === g.toLowerCase()}
              onChange={() => updateFilter('gender',
                filters.gender.toLowerCase() === g.toLowerCase() ? '' : g.toLowerCase()
              )}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Frame width */}
      <AccordionSection title="Frame width">
        <div className="space-y-3">
          {FRAME_WIDTHS.map(w => (
            <CheckRow
              key={w}
              label={w}
              checked={filters.size.toLowerCase() === w.toLowerCase()}
              onChange={() => updateFilter('size',
                filters.size.toLowerCase() === w.toLowerCase() ? '' : w.toLowerCase()
              )}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Color */}
      <AccordionSection title="Color" badge={filters.color ? 1 : 0}>
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map(c => (
            <button
              key={c.label}
              title={c.label}
              onClick={() => updateFilter('color',
                filters.color.toLowerCase() === c.label.toLowerCase() ? '' : c.label.toLowerCase()
              )}
              className={`w-7 h-7 rounded-full border-2 transition-all hover:scale-110
                ${filters.color.toLowerCase() === c.label.toLowerCase()
                  ? 'border-gray-900 ring-2 ring-gray-300 scale-110'
                  : 'border-gray-200 hover:border-gray-400'}`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Material */}
      <AccordionSection title="Material" badge={filters.material ? 1 : 0}>
        <div className="space-y-3">
          {MATERIALS.map(m => (
            <CheckRow
              key={m}
              label={m}
              checked={filters.material.toLowerCase() === m.toLowerCase()}
              onChange={() => updateFilter('material',
                filters.material.toLowerCase() === m.toLowerCase() ? '' : m.toLowerCase()
              )}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Frame price */}
      <AccordionSection title="Frame price" badge={filters.minPrice || filters.maxPrice ? 1 : 0}>
        <div className="space-y-3">
          {PRICE_RANGES.map((range, i) => (
            <RadioRow
              key={i}
              label={range.label}
              checked={
                (filters.minPrice ?? null) === range.min &&
                (filters.maxPrice ?? null) === range.max
              }
              onChange={() => {
                updateFilter('minPrice', range.min || '');
                updateFilter('maxPrice', range.max || '');
              }}
            />
          ))}
        </div>
      </AccordionSection>

      {/* Prescription */}
      <AccordionSection title="Prescription">
        <div className="space-y-3">
          {PRESCRIPTIONS.map(p => (
            <CheckRow key={p} label={p} checked={false} onChange={() => { }} />
          ))}
        </div>
      </AccordionSection>

      {/* Features */}
      <AccordionSection title="Features">
        <div className="space-y-3">
          {FEATURES.map(f => (
            <CheckRow key={f} label={f} checked={false} onChange={() => { }} />
          ))}
        </div>
      </AccordionSection>

      {/* Nose bridge */}
      <AccordionSection title="Nose bridge">
        <div className="space-y-3">
          {NOSE_BRIDGES.map(n => (
            <CheckRow key={n} label={n} checked={false} onChange={() => { }} />
          ))}
        </div>
      </AccordionSection>

      {/* Clear all */}
      {activeFilterCount > 0 && (
        <button
          onClick={clearAll}
          className="w-full mt-4 text-[12px] text-gray-500 hover:text-gray-900 underline transition-colors"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <Helmet>
        <title>{title} — VisionKart</title>
        <meta name="description" content={`Buy ${title.toLowerCase()} online at VisionKart. ${allFiltered.length}+ styles with free shipping.`} />
      </Helmet>

      <div className="bg-white min-h-screen">

        {/* Breadcrumb */}
        <div className="border-b border-gray-100 bg-white">
          <div className="lk-container py-2.5">
            <nav className="flex items-center gap-1.5 text-[12px] text-gray-400 flex-wrap">
              <Link to="/" className="hover:text-gray-700 transition-colors">Home</Link>
              <span>›</span>
              <Link to={`/${category}`} className="hover:text-gray-700 transition-colors capitalize">{title}</Link>
              {filters.shape && (
                <>
                  <span>›</span>
                  <span className="text-gray-600 font-medium capitalize">{filters.shape} {title}</span>
                </>
              )}
            </nav>
          </div>
        </div>

        <div className="lk-container pt-6 pb-24">
          <div className="flex gap-10 items-start">

            {/* ── Desktop Sidebar (Warby Parker width ~220px) ── */}
            <aside className="hidden lg:block w-64 flex-shrink-0 lk-sticky-sidebar pr-6 border-r border-gray-100">
              <Sidebar />
            </aside>

            {/* ── Main Content ── */}
            <div className="flex-1 min-w-0">

              {/* Title + Sort row */}
              <div className="flex items-center justify-between mb-5 gap-4">
                <div>
                  <h1 style={{ fontFamily: '"DM Serif Display", Georgia, serif', fontWeight: 400, fontSize: '26px', color: '#1a1a1a' }}>{title}</h1>
                  <p className="text-[13px] text-gray-500 mt-0.5">{allFiltered.length} frames</p>
                </div>
                <div className="flex items-center gap-3">
                  {/* Mobile filter button */}
                  <button
                    onClick={() => setShowMobileFilters(true)}
                    className="lg:hidden flex items-center gap-1.5 text-[13px] font-medium text-gray-700 border border-gray-300 px-3 py-2 rounded-lg hover:border-gray-900 transition-colors"
                  >
                    <HiAdjustments className="w-4 h-4" />
                    Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                  </button>
                  {/* Sort */}
                  <select
                    value={filters.sort}
                    onChange={e => updateFilter('sort', e.target.value)}
                    className="border border-gray-300 rounded-lg px-4 py-2.5 text-[14px] font-medium text-gray-800 bg-white focus:outline-none focus:border-gray-900 cursor-pointer"
                    style={{ fontFamily: '"DM Sans", sans-serif' }}
                  >
                    {SORT_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active filter pills */}
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {filters.shape && (
                    <button
                      onClick={() => updateFilter('shape', '')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 text-[12px] font-medium rounded-full hover:bg-gray-200 transition-colors"
                    >
                      × {filters.shape}
                    </button>
                  )}
                  {filters.gender && (
                    <button
                      onClick={() => updateFilter('gender', '')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 text-[12px] font-medium rounded-full hover:bg-gray-200 transition-colors"
                    >
                      × {filters.gender}
                    </button>
                  )}
                  {filters.color && (
                    <button
                      onClick={() => updateFilter('color', '')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 text-[12px] font-medium rounded-full hover:bg-gray-200 transition-colors"
                    >
                      × {filters.color}
                    </button>
                  )}
                  {(filters.minPrice || filters.maxPrice) && (
                    <button
                      onClick={() => { updateFilter('minPrice', ''); updateFilter('maxPrice', ''); }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 text-[12px] font-medium rounded-full hover:bg-gray-200 transition-colors"
                    >
                      × Price filter
                    </button>
                  )}
                  <button
                    onClick={clearAll}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-gray-500 text-[12px] underline hover:text-gray-900 transition-colors"
                  >
                    Reset
                  </button>
                </div>
              )}

              {/* Catalog Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <div className="flex gap-1">
                  {CATALOG_TABS.map(tab => (
                    <button
                      key={tab.value}
                      onClick={() => { setActiveTab(tab.value); setPage(1); }}
                      className={`lk-tab ${activeTab === tab.value ? 'active' : ''}`}
                    >
                      <span>{tab.icon}</span>
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Grid — 3 columns like Warby Parker */}
              {paginatedProducts.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {paginatedProducts.map((product, i) => (
                      <ProductCard key={product.id} product={product} index={i} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-12">
                      <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 border border-gray-200 rounded-lg text-[13px] font-medium hover:border-gray-900 disabled:opacity-30 transition-colors"
                      >
                        Previous
                      </button>
                      {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                        const n = i + 1;
                        return (
                          <button
                            key={n}
                            onClick={() => setPage(n)}
                            className={`w-9 h-9 rounded-lg text-[13px] font-medium transition-all
                              ${page === n ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}
                          >
                            {n}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="px-4 py-2 border border-gray-200 rounded-lg text-[13px] font-medium hover:border-gray-900 disabled:opacity-30 transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-24">
                  <div className="text-5xl mb-4">🔍</div>
                  <h3 className="text-lg font-bold text-gray-700 mb-2">No frames found</h3>
                  <p className="text-[13px] text-gray-500 mb-5">Try adjusting your filters</p>
                  <button
                    onClick={clearAll}
                    className="px-6 py-2.5 bg-gray-900 text-white text-[13px] font-semibold rounded-full hover:bg-gray-700 transition-colors"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Mobile Filter Drawer ── */}
        <AnimatePresence>
          {showMobileFilters && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 lg:hidden"
              onClick={() => setShowMobileFilters(false)}
            >
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                className="absolute left-0 top-0 h-full w-[85%] max-w-xs bg-white shadow-2xl flex flex-col"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                  <h2 className="font-bold text-[15px] text-gray-900">Filters</h2>
                  <button onClick={() => setShowMobileFilters(false)}>
                    <HiX className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-2">
                  <Sidebar />
                </div>
                <div className="px-5 pb-6 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="w-full py-3 bg-gray-900 text-white font-semibold rounded-full text-[13px] hover:bg-gray-700 transition-colors"
                  >
                    See {allFiltered.length} frames
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
