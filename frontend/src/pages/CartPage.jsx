import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineTrash, HiMinus, HiPlus, HiOutlineTag, HiOutlineArrowRight, HiOutlineShieldCheck } from 'react-icons/hi';
import { useCartStore } from '@/store';

export default function CartPage() {
  const { items, removeItem, updateQuantity, getSubtotal, getDiscount, getTotal, applyCoupon, removeCoupon, coupon } = useCartStore();
  const [couponCode, setCouponCode] = useState('');

  if (items.length === 0) {
    return (
      <>
        <Helmet><title>Cart — VisionKart</title></Helmet>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="w-24 h-24 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-5xl">🛍️</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-accent mb-2">Your cart is empty</h1>
            <p className="text-neutral-500 mb-6">Looks like you haven't added anything yet</p>
            <Link to="/eyeglasses" className="px-8 py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors">
              Start Shopping
            </Link>
          </div>
        </div>
      </>
    );
  }

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const total = getTotal();
  const shipping = subtotal >= 1500 ? 0 : 99;

  return (
    <>
      <Helmet><title>Cart ({items.length}) — VisionKart</title></Helmet>

      <div className="bg-neutral-50/50 min-h-screen">
        <div className="container-vk py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-neutral-400 mb-6">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <span className="text-accent font-medium">Shopping Cart</span>
          </nav>

          <h1 className="font-display text-3xl font-bold text-accent mb-8">Shopping Cart</h1>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="flex-1">
              <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
                <AnimatePresence>
                  {items.map(({ product, quantity }, index) => (
                    <motion.div
                      key={product.id}
                      layout
                      exit={{ opacity: 0, height: 0 }}
                      className={`flex gap-5 p-6 ${index !== items.length - 1 ? 'border-b border-neutral-100' : ''}`}
                    >
                      <Link to={`/product/${product.slug}`} className="flex-shrink-0">
                        <img src={product.thumbnail} alt={product.name} className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-xl bg-neutral-50" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[11px] text-primary font-bold uppercase tracking-wider">{product.brand.name}</p>
                            <Link to={`/product/${product.slug}`}>
                              <h3 className="font-semibold text-accent hover:text-primary transition-colors">{product.name}</h3>
                            </Link>
                            <p className="text-xs text-neutral-400 mt-0.5">{product.color} • {product.size} • {product.shape}</p>
                          </div>
                          <button onClick={() => removeItem(product.id)} className="p-2 text-neutral-400 hover:text-error rounded-lg hover:bg-error/5 transition-all">
                            <HiOutlineTrash className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="flex items-end justify-between mt-4">
                          <div className="flex items-center border border-neutral-200 rounded-xl">
                            <button onClick={() => updateQuantity(product.id, quantity - 1)} disabled={quantity <= 1} className="p-2.5 text-neutral-500 hover:text-primary disabled:opacity-30">
                              <HiMinus className="w-4 h-4" />
                            </button>
                            <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                            <button onClick={() => updateQuantity(product.id, quantity + 1)} className="p-2.5 text-neutral-500 hover:text-primary">
                              <HiPlus className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-accent">{product.currency}{(product.price * quantity).toLocaleString()}</p>
                            {product.discount > 0 && (
                              <p className="text-xs text-neutral-400 line-through">{product.currency}{(product.originalPrice * quantity).toLocaleString()}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:w-96 flex-shrink-0">
              <div className="bg-white rounded-2xl border border-neutral-100 p-6 sticky top-[100px]">
                <h2 className="font-display font-bold text-lg text-accent mb-6">Order Summary</h2>

                {/* Coupon */}
                <div className="mb-6">
                  {coupon ? (
                    <div className="flex items-center justify-between p-3 bg-success/5 border border-success/20 rounded-xl">
                      <div className="flex items-center gap-2">
                        <HiOutlineTag className="w-4 h-4 text-success" />
                        <span className="text-sm font-semibold text-success">{coupon.code}</span>
                      </div>
                      <button onClick={removeCoupon} className="text-xs text-neutral-400 hover:text-error">Remove</button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Enter coupon code"
                        className="flex-1 px-4 py-2.5 border-2 border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-primary transition-colors"
                      />
                      <button
                        onClick={() => { applyCoupon(couponCode); setCouponCode(''); }}
                        className="px-4 py-2.5 bg-primary/5 text-primary text-sm font-semibold rounded-xl hover:bg-primary/10 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  <p className="text-[11px] text-neutral-400 mt-2">Try: VISION20, FLAT500, NEWUSER</p>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Subtotal</span>
                    <span className="font-medium">₹{subtotal.toLocaleString()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-success">Coupon Discount</span>
                      <span className="font-medium text-success">-₹{discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Shipping</span>
                    <span className={`font-medium ${shipping === 0 ? 'text-success' : ''}`}>
                      {shipping === 0 ? 'FREE' : `₹${shipping}`}
                    </span>
                  </div>
                  <div className="border-t border-neutral-100 pt-3 flex justify-between">
                    <span className="font-display font-bold text-accent">Total</span>
                    <span className="font-display text-xl font-bold text-accent">₹{(total + shipping).toLocaleString()}</span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="w-full py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors flex items-center justify-center gap-2"
                >
                  Proceed to Checkout
                  <HiOutlineArrowRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center justify-center gap-1.5 mt-4 text-xs text-neutral-400">
                  <HiOutlineShieldCheck className="w-4 h-4" />
                  Secure checkout powered by Razorpay & Stripe
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
