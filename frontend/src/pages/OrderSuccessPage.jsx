import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { HiOutlineCheck, HiOutlineShoppingBag, HiOutlineHome } from 'react-icons/hi';

export default function OrderSuccessPage() {
  const location = useLocation();
  const orderId = location.state?.orderId || `VK-${Date.now().toString(36).toUpperCase()}`;

  return (
    <>
      <Helmet><title>Order Confirmed — VisionKart</title></Helmet>
      <div className="min-h-screen bg-gradient-to-b from-success/5 to-white flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 bg-success rounded-full flex items-center justify-center mx-auto mb-8"
          >
            <HiOutlineCheck className="w-12 h-12 text-white" />
          </motion.div>

          <h1 className="font-display text-3xl font-bold text-accent mb-3">Order Confirmed!</h1>
          <p className="text-neutral-500 mb-2">Your order has been placed successfully</p>
          <p className="text-sm text-neutral-400 mb-8">
            Order ID: <span className="font-mono font-semibold text-primary">{orderId}</span>
          </p>

          <div className="bg-white rounded-2xl border border-neutral-100 p-6 mb-8 text-left">
            <h3 className="font-semibold text-accent mb-4">What happens next?</h3>
            <div className="space-y-4">
              {[
                { step: 1, title: 'Order Processing', desc: 'We\'re preparing your order', time: 'Within 24 hours' },
                { step: 2, title: 'Quality Check', desc: 'Every frame goes through quality inspection', time: '1-2 days' },
                { step: 3, title: 'Shipped', desc: 'Your order will be shipped via express delivery', time: '2-3 days' },
                { step: 4, title: 'Delivered', desc: 'Enjoy your new eyewear!', time: '5-7 days total' },
              ].map(item => (
                <div key={item.step} className="flex gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-primary">{item.step}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-accent">{item.title}</p>
                    <p className="text-xs text-neutral-500">{item.desc}</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Link
              to="/"
              className="flex-1 py-3.5 border-2 border-primary text-primary font-semibold rounded-xl hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
            >
              <HiOutlineHome className="w-4 h-4" /> Home
            </Link>
            <Link
              to="/eyeglasses"
              className="flex-1 py-3.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors flex items-center justify-center gap-2"
            >
              <HiOutlineShoppingBag className="w-4 h-4" /> Continue Shopping
            </Link>
          </div>
        </motion.div>
      </div>
    </>
  );
}
