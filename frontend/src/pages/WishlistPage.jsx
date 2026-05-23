import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineHeart, HiOutlineShoppingBag, HiOutlineTrash } from 'react-icons/hi';
import { useWishlistStore, useCartStore } from '@/store';
import ProductCard from '@/components/product/ProductCard';

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();
  const { addItem } = useCartStore();

  return (
    <>
      <Helmet><title>Wishlist ({items.length}) — VisionKart</title></Helmet>

      <div className="bg-neutral-50/50 min-h-screen">
        <div className="container-vk py-8">
          <nav className="flex items-center gap-2 text-xs text-neutral-400 mb-6">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-accent font-medium">Wishlist</span>
          </nav>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-accent">My Wishlist</h1>
              <p className="text-neutral-500 mt-1">{items.length} items saved</p>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 border border-neutral-100">
                <HiOutlineHeart className="w-10 h-10 text-neutral-300" />
              </div>
              <h2 className="font-display text-xl font-bold text-accent mb-2">Your wishlist is empty</h2>
              <p className="text-neutral-500 mb-6">Save items you love to buy them later</p>
              <Link to="/eyeglasses" className="px-8 py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors">
                Explore Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              <AnimatePresence>
                {items.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
