import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  HiOutlineHeart,
  HiOutlineShoppingBag,
  HiOutlineUser,
  HiSearch,
  HiX,
  HiMenu,
  HiChevronDown,
} from 'react-icons/hi';
import { useCartStore, useWishlistStore, useUIStore, useAuthStore } from '@/store';
import { MEGA_MENU_DATA } from '@/constants';
import CartDrawer from './CartDrawer';
import MobileMenu from './MobileMenu';
import SearchOverlay from './SearchOverlay';

const NAV = [
  { label: 'EYEGLASSES',    href: '/eyeglasses',           key: 'eyeglasses' },
  { label: 'SUNGLASSES',    href: '/sunglasses',            key: null },
  { label: 'CONTACTS',      href: '/contact-lenses',        key: 'contact-lenses' },
  { label: 'SPECIAL POWER', href: '/eyeglasses?type=power', key: null },
  { label: 'TRY AR',         href: '/try-on',                key: null },
];

/* ─── Glasses SVG Logo (matches screenshot "OO" with bridge) ─── */
function GlassesLogo() {
  return (
    <svg width="44" height="24" viewBox="0 0 44 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Left lens */}
      <rect x="1" y="4" width="17" height="14" rx="7" stroke="white" strokeWidth="2.2" fill="none"/>
      {/* Right lens */}
      <rect x="26" y="4" width="17" height="14" rx="7" stroke="white" strokeWidth="2.2" fill="none"/>
      {/* Bridge */}
      <path d="M18 11 Q22 8 26 11" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {/* Left arm */}
      <line x1="1" y1="11" x2="-3" y2="11" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      {/* Right arm */}
      <line x1="43" y1="11" x2="47" y2="11" stroke="white" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

export default function Header() {
  const [activeMenu, setActiveMenu]   = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const menuRef  = useRef(null);
  const location = useLocation();
  const navigate  = useNavigate();

  const {
    toggleCartDrawer, isCartDrawerOpen, closeCartDrawer,
    isMobileMenuOpen, toggleMobileMenu, closeMobileMenu,
    isSearchOpen, toggleSearch, closeSearch,
  } = useUIStore();
  const cartCount     = useCartStore(s => s.getItemCount());
  const wishlistCount = useWishlistStore(s => s.items.length);
  const { isAuthenticated } = useAuthStore();

  // Close ALL overlays whenever the user navigates to a new route.
  // Without this, Zustand's in-memory state keeps overlays open across
  // page transitions (e.g. leaving home → login → home with CartDrawer still open).
  useEffect(() => {
    setActiveMenu(null);
    closeCartDrawer();
    closeMobileMenu();
    closeSearch();
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = e => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const placeholders = [
    'Search "sunglasses"',
    'Search "eyeglasses"',
    'Search "contact lenses"',
    'Search "premium frames"',
    'Search "computer glasses"',
    'Search "blue cut lenses"',
    'Search "kids eyeglasses"'
  ];

  useEffect(() => {
    if (isSearchFocused || searchQuery.length > 0) return;

    const intervalId = setInterval(() => {
      setPlaceholderIndex(prev => (prev + 1) % placeholders.length);
    }, 3000);

    return () => clearInterval(intervalId);
  }, [isSearchFocused, searchQuery.length, placeholders.length]);

  return (
    <>
      <div className="sticky top-0 z-50">

        {/* ══════════════════ MAIN DARK NAVBAR ══════════════════ */}
        <nav
          ref={menuRef}
          className="lk-navbar"
          onMouseLeave={() => setActiveMenu(null)}
        >
          <div className="lk-navbar__inner">

            {/* ── Logo ── */}
            <Link to="/" className="lk-navbar__logo" aria-label="VisionKart Home">
              <GlassesLogo />
            </Link>

            {/* ── Desktop Nav Links ── */}
            <ul className="lk-navbar__links">
              {NAV.map(link => (
                <li
                  key={link.label}
                  className="lk-navbar__item"
                  onMouseEnter={() => link.key ? setActiveMenu(link.key) : setActiveMenu(null)}
                >
                  <Link
                    to={link.href}
                    className={`lk-navbar__link${link.key && activeMenu === link.key ? ' lk-navbar__link--active' : ''}`}
                  >
                    {link.label}
                    {link.key && (
                      <HiChevronDown
                        className={`lk-navbar__chevron${activeMenu === link.key ? ' lk-navbar__chevron--open' : ''}`}
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            {/* ── Search Bar ── */}
            <form onSubmit={handleSearch} className="lk-navbar__search">
              <HiSearch className="lk-navbar__search-icon" />
              <div className="relative w-full h-full flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="lk-navbar__search-input"
                />
                {/* Rotating Placeholder Overlay */}
                <AnimatePresence mode="wait">
                  {!searchQuery && !isSearchFocused && (
                    <motion.div
                      key={placeholderIndex}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="absolute left-[44px] right-[18px] text-[14px] text-[#9ca3af] pointer-events-none whitespace-nowrap overflow-hidden text-ellipsis"
                    >
                      {placeholders[placeholderIndex]}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </form>

            {/* ── Right Icons ── */}
            <div className="lk-navbar__actions">

              {/* Mobile search toggle */}
              <button
                onClick={toggleSearch}
                className="lk-navbar__icon-btn lg:hidden"
                aria-label="Search"
              >
                <HiSearch className="lk-navbar__icon" />
              </button>

              {/* Wishlist */}
              <Link to="/wishlist" className="lk-navbar__icon-btn" aria-label="Wishlist">
                <HiOutlineHeart className="lk-navbar__icon" />
                {wishlistCount > 0 && (
                  <span className="lk-navbar__badge">{wishlistCount}</span>
                )}
              </Link>

              {/* Cart */}
              <button onClick={toggleCartDrawer} className="lk-navbar__icon-btn" aria-label="Cart">
                <HiOutlineShoppingBag className="lk-navbar__icon" />
                {cartCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="lk-navbar__badge"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </button>

              {/* User */}
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                className="lk-navbar__icon-btn"
                aria-label="Account"
              >
                <HiOutlineUser className="lk-navbar__icon" />
              </Link>

              {/* Mobile hamburger */}
              <button
                onClick={toggleMobileMenu}
                className="lk-navbar__icon-btn lg:hidden"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <HiX className="lk-navbar__icon" /> : <HiMenu className="lk-navbar__icon" />}
              </button>
            </div>
          </div>

          {/* ══ Mega Menu ══ */}
          <AnimatePresence>
            {activeMenu && MEGA_MENU_DATA[activeMenu] && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className={`lk-megamenu ${['eyeglasses', 'contact-lenses'].includes(activeMenu) ? 'lk-megamenu-eyeglasses' : ''}`}
                onMouseEnter={() => setActiveMenu(activeMenu)}
                onMouseLeave={() => setActiveMenu(null)}
              >
                {['eyeglasses', 'contact-lenses'].includes(activeMenu) ? (
                  <div className="lk-megamenu-eyeglasses-inner">
                    <div 
                      className="lk-megamenu-eyeglasses-grid" 
                      style={{ gridTemplateColumns: `repeat(${MEGA_MENU_DATA[activeMenu].categories?.length || 5}, 1fr) 280px` }}
                    >
                      {/* Left side categories */}
                      {MEGA_MENU_DATA[activeMenu].categories?.map((cat, i) => (
                        <div key={i} className="min-w-0">
                          <h4 className="text-[14px] font-bold text-gray-900 mb-4 tracking-wide">
                            {cat.heading}
                          </h4>
                          <ul className="space-y-3">
                            {cat.links.map((link, j) => (
                              <li key={j}>
                                <Link
                                  to={link.href}
                                  className="text-[14px] text-gray-500 hover:text-[#003399] transition-colors block"
                                  onClick={() => setActiveMenu(null)}
                                >
                                  {link.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      
                      {/* Right side featured card */}
                      {MEGA_MENU_DATA[activeMenu].featured && (
                        <div className="lk-megamenu-eyeglasses-promo">
                          <Link
                            to={MEGA_MENU_DATA[activeMenu].featured.href}
                            onClick={() => setActiveMenu(null)}
                            className="block group"
                          >
                            <div className="w-full aspect-[4/3] rounded-[12px] overflow-hidden bg-gray-50 mb-4 flex items-center justify-center p-2">
                              <img
                                src={MEGA_MENU_DATA[activeMenu].featured.image}
                                alt={MEGA_MENU_DATA[activeMenu].featured.title}
                                className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                              />
                            </div>
                            <h5 className="text-[16px] font-bold text-gray-900 mb-1 group-hover:text-[#003399] transition-colors">
                              {MEGA_MENU_DATA[activeMenu].featured.title}
                            </h5>
                            <p className="text-[14px] text-gray-500 leading-relaxed">
                              {MEGA_MENU_DATA[activeMenu].featured.description}
                            </p>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="lk-container py-8">
                    <div className="flex gap-12">
                      {MEGA_MENU_DATA[activeMenu].categories?.map((cat, i) => (
                        <div key={i} className="min-w-0">
                          <h4 className="text-[11px] font-bold text-[#003399] uppercase tracking-widest mb-3">
                            {cat.heading}
                          </h4>
                          <ul className="space-y-2">
                            {cat.links.map((link, j) => (
                              <li key={j}>
                                <Link
                                  to={link.href}
                                  className="text-[13px] text-gray-600 hover:text-[#003399] transition-colors block"
                                  onClick={() => setActiveMenu(null)}
                                >
                                  {link.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                      {MEGA_MENU_DATA[activeMenu].featured && (
                        <div className="ml-auto">
                          <Link
                            to={MEGA_MENU_DATA[activeMenu].featured.href}
                            onClick={() => setActiveMenu(null)}
                            className="block group"
                          >
                            <div className="w-48 h-32 rounded-xl overflow-hidden bg-gray-100">
                              <img
                                src={MEGA_MENU_DATA[activeMenu].featured.image}
                                alt={MEGA_MENU_DATA[activeMenu].featured.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                              />
                            </div>
                            <p className="text-sm font-bold text-gray-800 mt-2 group-hover:text-[#003399] transition-colors">
                              {MEGA_MENU_DATA[activeMenu].featured.title}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {MEGA_MENU_DATA[activeMenu].featured.description}
                            </p>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {isSearchOpen    && <SearchOverlay />}
        {isCartDrawerOpen && <CartDrawer />}
        {isMobileMenuOpen && <MobileMenu />}
      </AnimatePresence>
    </>
  );
}
