import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineHeart, HiHeart, HiOutlineCamera } from 'react-icons/hi';
import { useCartStore, useWishlistStore } from '@/store';

/* Color swatch dots for a product */
const SWATCH_COLORS = ['#111111', '#5b5b5b', '#b8860b', '#1a3a8f', '#8b0000'];

export default function ProductCard({ product, index = 0 }) {
  const { addItem } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();
  const wishlisted = isInWishlist(product.id);
  const [imgLoaded, setImgLoaded] = useState(false);

  // Extract numeric part from id like "VK-0001" -> 1
  const idNum = parseInt(product.id?.replace(/\D/g, '') || '0', 10);
  const swatchCount = 2 + (idNum % 3);
  const swatches = SWATCH_COLORS.slice(0, swatchCount);

  return (
    <div className="flex flex-col h-full font-sans">
      {/* ── Image Block (Warby Parker Style) ── */}
      <div className="relative rounded-xl overflow-hidden aspect-[4/3] flex items-center justify-center p-8 bg-[#f5f6f6] mb-4">
        <Link to={`/product/${product.slug}`} className="absolute inset-0 flex items-center justify-center p-6">
          {!imgLoaded && <div className="absolute inset-0 skeleton" />}
          <img
            src={product.thumbnail}
            alt={product.name}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            className={`w-full h-full object-contain transition-opacity duration-700
              ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
        </Link>

        {/* Wishlist Heart (Bottom Left) */}
        <button
          onClick={(e) => { e.preventDefault(); toggleItem(product); }}
          className="absolute bottom-3 left-3 p-2 bg-white rounded-full shadow-sm text-gray-500 hover:text-red-500 transition-colors z-10"
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {wishlisted
            ? <HiHeart className="w-4 h-4 text-red-500" />
            : <HiOutlineHeart className="w-4 h-4" />}
        </button>

        {/* Try On Button (Bottom Right) */}
        <Link
          to={`/try-on?product=${product.id}`}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full shadow-sm text-gray-800 text-[12px] font-semibold hover:bg-gray-50 transition-colors z-10"
        >
          <HiOutlineCamera className="w-4 h-4" />
          <span>Try on</span>
        </Link>
      </div>

      {/* ── Info Block ── */}
      <div className="flex flex-col flex-1 px-1">
          {/* Name and Price — Warby Parker uses Serif for name, light weight for price */}
          <div className="flex justify-between items-baseline mb-3">
            <Link to={`/product/${product.slug}`}>
              <h3 style={{ fontFamily: '"DM Serif Display", Georgia, serif', fontWeight: 400, fontSize: '20px', color: '#1a1a1a', letterSpacing: '-0.02em' }}>
                {product.name.split(' ').slice(-1)[0]}
              </h3>
            </Link>
            <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: '15px', fontWeight: 400, color: '#1a1a1a' }}>
              ₹{product.price?.toLocaleString()}
            </span>
          </div>

        {/* Color Swatches */}
        <div className="flex items-center gap-1.5 mb-5">
          {swatches.map((color, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full shadow-inner ${i === 0 ? 'ring-1 ring-offset-2 ring-gray-400' : ''}`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>

        {/* Add to Cart Button — Warby Parker style pill button */}
        <button
          onClick={() => addItem(product)}
          style={{ fontFamily: '"DM Sans", sans-serif', fontSize: '14px', fontWeight: 500, letterSpacing: '0.01em' }}
          className="mt-auto w-full py-2.5 bg-white border border-[#1a1a1a] text-[#1a1a1a] rounded-full hover:bg-gray-50 transition-colors"
        >
          Select lenses and buy
        </button>
      </div>
    </div>
  );
}
