import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineX, HiOutlineTrash, HiMinus, HiPlus } from 'react-icons/hi';
import { useCartStore, useUIStore } from '@/store';

export default function CartDrawer() {
  const { items, removeItem, updateQuantity, getSubtotal, getItemCount } = useCartStore();
  const { closeCartDrawer } = useUIStore();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
      onClick={closeCartDrawer}
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-elevated flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
          <div>
            <h2 className="font-display font-bold text-lg text-accent">Shopping Bag</h2>
            <p className="text-xs text-neutral-500">{getItemCount()} items</p>
          </div>
          <button onClick={closeCartDrawer} className="p-2 rounded-xl hover:bg-neutral-50 transition-colors">
            <HiOutlineX className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
                <span className="text-3xl">🛍️</span>
              </div>
              <p className="font-display font-semibold text-accent">Your bag is empty</p>
              <p className="text-sm text-neutral-500 mt-1 mb-4">Add items to your cart to continue shopping</p>
              <Link
                to="/eyeglasses"
                onClick={closeCartDrawer}
                className="px-6 py-2.5 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary-light transition-colors"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="flex gap-4 p-3 rounded-xl bg-neutral-50/50"
                >
                  <Link to={`/product/${product.slug}`} onClick={closeCartDrawer} className="flex-shrink-0">
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-lg bg-neutral-100"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${product.slug}`}
                      onClick={closeCartDrawer}
                      className="text-sm font-medium text-accent line-clamp-2 hover:text-primary transition-colors"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-neutral-500 mt-0.5">{product.color} • {product.size}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 bg-white rounded-lg border border-neutral-200">
                        <button
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          disabled={quantity <= 1}
                          className="p-1.5 text-neutral-500 hover:text-primary disabled:opacity-30 transition-colors"
                        >
                          <HiMinus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-semibold w-6 text-center">{quantity}</span>
                        <button
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="p-1.5 text-neutral-500 hover:text-primary transition-colors"
                        >
                          <HiPlus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-primary">
                          {product.currency}{(product.price * quantity).toLocaleString()}
                        </span>
                        <button
                          onClick={() => removeItem(product.id)}
                          className="p-1.5 text-neutral-400 hover:text-error transition-colors"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-neutral-100 px-6 py-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-neutral-500">Subtotal</span>
              <span className="font-bold text-accent">₹{getSubtotal().toLocaleString()}</span>
            </div>
            <p className="text-xs text-neutral-400">Shipping & taxes calculated at checkout</p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={closeCartDrawer}
                className="py-3 text-center text-sm font-semibold text-primary border-2 border-primary rounded-xl hover:bg-primary/5 transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={closeCartDrawer}
                className="py-3 text-center text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-light transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
