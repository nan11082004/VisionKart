import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineSearch, HiOutlineX, HiOutlineTrendingUp, HiOutlineClock } from 'react-icons/hi';
import { useUIStore } from '@/store';
import { products } from '@/data/products';

export default function SearchOverlay() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { closeSearch } = useUIStore();

  const trendingSearches = ['Aviator', 'Round Frames', 'Blue Light', 'Polarized', 'Cat Eye'];
  const recentSearches = ['John Jacobs Rectangle', 'Vincent Chase Classic'];

  useEffect(() => {
    inputRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    if (query.length > 1) {
      const q = query.toLowerCase();
      const filtered = products
        .filter(p =>
          p.name.toLowerCase().includes(q) ||
          p.brand.name.toLowerCase().includes(q) ||
          p.shape.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q)
        )
        .slice(0, 6);
      setResults(filtered);
    } else {
      setResults([]);
    }
  }, [query]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      closeSearch();
    }
  };

  const handleProductClick = (slug) => {
    navigate(`/product/${slug}`);
    closeSearch();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
      onClick={closeSearch}
    >
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -20, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="bg-white w-full max-w-3xl mx-auto mt-20 rounded-2xl shadow-elevated overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex items-center px-6 py-4 border-b border-neutral-100">
          <HiOutlineSearch className="w-5 h-5 text-neutral-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for eyeglasses, sunglasses, brands..."
            className="flex-1 px-4 text-base text-accent placeholder:text-neutral-400 outline-none bg-transparent"
          />
          <button onClick={closeSearch} type="button" className="p-1.5 rounded-lg hover:bg-neutral-100 transition-colors">
            <HiOutlineX className="w-5 h-5 text-neutral-500" />
          </button>
        </form>

        {/* Content */}
        <div className="max-h-[60vh] overflow-y-auto p-6">
          {results.length > 0 ? (
            <div>
              <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">Products</h3>
              <div className="space-y-2">
                {results.map(product => (
                  <button
                    key={product.id}
                    onClick={() => handleProductClick(product.slug)}
                    className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-neutral-50 transition-colors text-left"
                  >
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      className="w-14 h-14 object-cover rounded-lg bg-neutral-100"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-accent truncate">{product.name}</p>
                      <p className="text-xs text-neutral-500">{product.brand.name} • {product.shape}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-primary">{product.currency}{product.price.toLocaleString()}</p>
                      {product.discount > 0 && (
                        <p className="text-xs text-neutral-400 line-through">{product.currency}{product.originalPrice.toLocaleString()}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Trending */}
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                  <HiOutlineTrendingUp className="w-3.5 h-3.5" /> Trending Searches
                </h3>
                <div className="flex flex-wrap gap-2">
                  {trendingSearches.map(term => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-3 py-1.5 bg-neutral-50 text-sm text-neutral-600 rounded-full hover:bg-primary/5 hover:text-primary transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
              {/* Recent */}
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                  <HiOutlineClock className="w-3.5 h-3.5" /> Recent Searches
                </h3>
                <div className="space-y-1">
                  {recentSearches.map(term => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm text-neutral-600 rounded-lg hover:bg-neutral-50 transition-colors text-left"
                    >
                      <HiOutlineClock className="w-4 h-4 text-neutral-400" />
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
