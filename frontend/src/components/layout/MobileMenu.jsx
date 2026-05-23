import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineChevronDown, HiOutlineHeart, HiOutlineUser, HiOutlinePhone } from 'react-icons/hi';
import { useUIStore, useAuthStore } from '@/store';
import { NAV_LINKS, MEGA_MENU_DATA } from '@/constants';

export default function MobileMenu() {
  const [expandedMenu, setExpandedMenu] = useState(null);
  const { closeMobileMenu } = useUIStore();
  const { isAuthenticated } = useAuthStore();

  const toggleExpand = (key) => {
    setExpandedMenu(expandedMenu === key ? null : key);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[55] bg-black/50 backdrop-blur-sm lg:hidden"
      onClick={closeMobileMenu}
    >
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: '-100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute left-0 top-0 h-full w-[85%] max-w-sm bg-white shadow-elevated flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* User Section */}
        <div className="bg-primary px-6 py-8">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <HiOutlineUser className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="font-display font-bold text-white">Welcome!</p>
                <Link to="/account" onClick={closeMobileMenu} className="text-sm text-secondary">
                  My Account →
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-white/70 text-sm mb-2">Welcome to VisionKart</p>
              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="inline-block px-6 py-2.5 bg-white text-primary text-sm font-semibold rounded-xl hover:bg-neutral-50 transition-colors"
              >
                Sign In / Register
              </Link>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4">
          {NAV_LINKS.map((link) => {
            const menuKey = link.href.replace('/', '');
            const hasMenu = link.hasMenu && MEGA_MENU_DATA[menuKey];

            return (
              <div key={link.label} className="border-b border-neutral-50">
                <div className="flex items-center">
                  <Link
                    to={link.href}
                    onClick={closeMobileMenu}
                    className={`flex-1 px-6 py-3.5 text-sm font-medium ${
                      link.isSpecial ? 'text-secondary' : 'text-accent'
                    }`}
                  >
                    {link.isSpecial && <span className="inline-block w-1.5 h-1.5 bg-secondary rounded-full mr-2 animate-pulse" />}
                    {link.label}
                  </Link>
                  {hasMenu && (
                    <button
                      onClick={() => toggleExpand(menuKey)}
                      className="px-4 py-3.5"
                    >
                      <HiOutlineChevronDown
                        className={`w-4 h-4 text-neutral-400 transition-transform ${
                          expandedMenu === menuKey ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>

                {/* Submenu */}
                {hasMenu && expandedMenu === menuKey && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-neutral-50 px-6 py-3 overflow-hidden"
                  >
                    {MEGA_MENU_DATA[menuKey].categories.map((cat, idx) => (
                      <div key={idx} className="mb-4 last:mb-0">
                        <p className="text-[11px] font-bold text-primary uppercase tracking-wider mb-1.5">
                          {cat.heading}
                        </p>
                        <div className="grid grid-cols-2 gap-1">
                          {cat.links.map((subLink, subIdx) => (
                            <Link
                              key={subIdx}
                              to={subLink.href}
                              onClick={closeMobileMenu}
                              className="text-xs text-neutral-600 py-1 hover:text-primary transition-colors"
                            >
                              {subLink.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </div>
            );
          })}

          {/* Extra Links */}
          <div className="mt-4 px-6 space-y-1">
            <Link to="/wishlist" onClick={closeMobileMenu} className="flex items-center gap-3 py-3 text-sm text-neutral-600">
              <HiOutlineHeart className="w-5 h-5" /> Wishlist
            </Link>
            <Link to="/stores" onClick={closeMobileMenu} className="flex items-center gap-3 py-3 text-sm text-neutral-600">
              <HiOutlinePhone className="w-5 h-5" /> Store Locator
            </Link>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-neutral-100 px-6 py-4">
          <a href="tel:1800-000-0000" className="flex items-center gap-2 text-sm text-neutral-500">
            <HiOutlinePhone className="w-4 h-4" />
            Need help? Call 1800-000-0000
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}
