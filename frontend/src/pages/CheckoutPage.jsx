import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  HiOutlineCreditCard, HiOutlineTruck, HiOutlineShieldCheck,
  HiOutlineCheck, HiOutlineChevronLeft, HiOutlineLockClosed,
} from 'react-icons/hi';
import { useCartStore, useAuthStore } from '@/store';

const checkoutSchema = z.object({
  firstName: z.string().min(2, 'Required'),
  lastName: z.string().min(2, 'Required'),
  email: z.string().email('Invalid email'),
  phone: z.string().min(10, 'Invalid phone'),
  address: z.string().min(5, 'Required'),
  city: z.string().min(2, 'Required'),
  state: z.string().min(2, 'Required'),
  pincode: z.string().min(6, 'Invalid pincode'),
});

/* ── Styles ── */
const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(180deg, #f8f9fb 0%, #eef1f6 100%)' },
  container: { maxWidth: '1100px', margin: '0 auto', padding: '32px 20px 60px' },
  backLink: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#888', textDecoration: 'none', marginBottom: '28px', fontFamily: '"DM Sans", sans-serif', transition: 'color 0.2s' },
  
  /* Progress Bar */
  progressWrap: { display: 'flex', alignItems: 'center', maxWidth: '420px', marginBottom: '40px' },
  stepCircle: (active, done) => ({
    width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: 700, flexShrink: 0, transition: 'all 0.3s',
    background: done ? '#28a745' : active ? '#1a1a1a' : '#e0e0e0',
    color: done || active ? '#fff' : '#999',
  }),
  stepLabel: (active) => ({ fontSize: '12px', fontWeight: active ? 600 : 400, color: active ? '#1a1a1a' : '#aaa', marginLeft: '8px', whiteSpace: 'nowrap' }),
  stepLine: (done) => ({ flex: 1, height: '2px', margin: '0 12px', background: done ? '#28a745' : '#e0e0e0', borderRadius: '2px' }),

  /* Layout */
  grid: { display: 'flex', gap: '32px', flexWrap: 'wrap' },
  formCol: { flex: '1 1 580px', minWidth: 0 },
  summaryCol: { width: '360px', flexShrink: 0 },

  /* Card */
  card: { background: '#fff', borderRadius: '20px', padding: '32px', boxShadow: '0 2px 16px rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.04)' },
  cardTitle: { fontFamily: '"DM Serif Display", Georgia, serif', fontSize: '22px', fontWeight: 400, color: '#1a1a1a', marginBottom: '24px' },

  /* Inputs */
  inputGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  inputLabel: { fontSize: '12px', fontWeight: 600, color: '#555', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: '"DM Sans", sans-serif' },
  input: (err) => ({
    width: '100%', padding: '14px 16px', borderRadius: '12px', fontSize: '14px', fontFamily: '"DM Sans", sans-serif',
    border: `2px solid ${err ? '#e02020' : '#eee'}`, outline: 'none', transition: 'border-color 0.2s, box-shadow 0.2s',
    background: '#fafafa',
  }),
  inputErr: { fontSize: '11px', color: '#e02020', marginTop: '2px' },
  fullSpan: { gridColumn: '1 / -1' },

  /* Buttons */
  primaryBtn: {
    width: '100%', padding: '16px 0', borderRadius: '50px', border: 'none', fontSize: '15px', fontWeight: 700,
    color: '#fff', background: '#1a1a1a', cursor: 'pointer', fontFamily: '"DM Sans", sans-serif',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.12)', transition: 'all 0.2s', marginTop: '28px',
    letterSpacing: '0.03em',
  },
  secondaryBtn: {
    flex: 1, padding: '16px 0', borderRadius: '50px', border: '2px solid #ddd', fontSize: '14px', fontWeight: 600,
    color: '#555', background: '#fff', cursor: 'pointer', fontFamily: '"DM Sans", sans-serif',
    transition: 'all 0.2s',
  },
  payBtn: {
    flex: 2, padding: '16px 0', borderRadius: '50px', border: 'none', fontSize: '15px', fontWeight: 700,
    color: '#fff', background: '#1a1a1a', cursor: 'pointer', fontFamily: '"DM Sans", sans-serif',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    boxShadow: '0 4px 14px rgba(0,0,0,0.12)', transition: 'all 0.2s',
  },

  /* Payment Methods */
  paymentOption: (selected) => ({
    width: '100%', display: 'flex', alignItems: 'center', gap: '16px', padding: '18px 20px',
    borderRadius: '14px', border: `2px solid ${selected ? '#1a1a1a' : '#eee'}`,
    background: selected ? '#fafafa' : '#fff', cursor: 'pointer', textAlign: 'left',
    transition: 'all 0.2s',
  }),
  paymentRadio: (selected) => ({
    width: '20px', height: '20px', borderRadius: '50%', border: `2px solid ${selected ? '#1a1a1a' : '#ccc'}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  }),
  paymentDot: { width: '10px', height: '10px', borderRadius: '50%', background: '#1a1a1a' },

  /* Order Summary */
  summaryCard: {
    background: '#fff', borderRadius: '20px', padding: '28px', position: 'sticky', top: '100px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.04)',
  },
  summaryTitle: { fontFamily: '"DM Serif Display", Georgia, serif', fontSize: '18px', fontWeight: 400, color: '#1a1a1a', marginBottom: '20px' },
  itemRow: { display: 'flex', gap: '14px', alignItems: 'center', paddingBottom: '14px', marginBottom: '14px', borderBottom: '1px solid #f5f5f5' },
  itemImg: { width: '56px', height: '56px', objectFit: 'contain', borderRadius: '10px', background: '#f5f5f5', padding: '4px' },
  itemName: { fontSize: '13px', fontWeight: 600, color: '#1a1a1a', marginBottom: '2px', fontFamily: '"DM Sans", sans-serif' },
  itemQty: { fontSize: '11px', color: '#999' },
  itemPrice: { fontSize: '14px', fontWeight: 700, color: '#1a1a1a', marginLeft: 'auto', flexShrink: 0 },
  divider: { height: '1px', background: '#f0f0f0', margin: '16px 0' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', color: '#777', marginBottom: '8px' },
  totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '2px solid #f0f0f0', marginTop: '8px' },
  totalLabel: { fontFamily: '"DM Serif Display", Georgia, serif', fontSize: '16px', fontWeight: 400, color: '#1a1a1a' },
  totalAmount: { fontFamily: '"DM Serif Display", Georgia, serif', fontSize: '22px', fontWeight: 400, color: '#1a1a1a' },
  secureBadge: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '20px', fontSize: '11px', color: '#aaa' },

  /* Trust Strip */
  trustStrip: { display: 'flex', justifyContent: 'center', gap: '32px', marginTop: '32px', flexWrap: 'wrap' },
  trustItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#888', fontFamily: '"DM Sans", sans-serif' },
};

export default function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { items, getSubtotal, getDiscount, getTotal, clearCart, coupon } = useCartStore();
  const { user, token } = useAuthStore();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: user?.name?.split(' ')[0] || '',
      lastName: user?.name?.split(' ')[1] || '',
      email: user?.email || '',
    },
  });

  const subtotal = getSubtotal();
  const discount = getDiscount();
  const total = getTotal();
  const shipping = subtotal >= 1500 ? 0 : 99;
  const grandTotal = total + shipping;

  const onSubmit = async (data) => {
    if (step === 1) { setStep(2); return; }
    setLoading(true);

    try {
      const payload = {
        items: items.map(item => ({
          product_id: item.product.id || 'STATIC',
          product_name: item.product.name,
          price: item.product.price,
          quantity: item.quantity
        })),
        shipping_address: {
          first_name: data.firstName,
          last_name: data.lastName,
          email: data.email,
          phone: data.phone,
          address: data.address,
          city: data.city,
          state: data.state,
          pincode: data.pincode
        },
        payment_method: paymentMethod,
        coupon_code: coupon ? coupon.code : null,
      };

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error('Failed to submit order');
      }

      const result = await res.json();
      clearCart();
      navigate('/order-success', { state: { orderId: result.data?.order_number } });
    } catch (err) {
      console.error(err);
      toast.error('Error placing order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <Helmet><title>Checkout — VisionKart</title></Helmet>
        <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛒</div>
            <h1 style={{ fontFamily: '"DM Serif Display", Georgia, serif', fontSize: '24px', marginBottom: '12px' }}>Your cart is empty</h1>
            <p style={{ fontSize: '14px', color: '#888', marginBottom: '24px' }}>Add some frames to get started</p>
            <Link to="/eyeglasses" style={{ ...styles.primaryBtn, width: 'auto', display: 'inline-flex', padding: '14px 40px', textDecoration: 'none' }}>
              Continue Shopping
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet><title>Checkout — VisionKart</title></Helmet>
      <div style={styles.page}>
        <div style={styles.container}>
          {/* Back */}
          <Link to="/cart" style={styles.backLink}>
            <HiOutlineChevronLeft style={{ width: '16px', height: '16px' }} /> Back to Cart
          </Link>

          {/* Progress Steps */}
          <div style={styles.progressWrap}>
            {['Shipping', 'Payment', 'Confirm'].map((label, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', flex: i < 2 ? 1 : 'none' }}>
                <div style={styles.stepCircle(step === i + 1, step > i + 1)}>
                  {step > i + 1 ? <HiOutlineCheck style={{ width: '16px', height: '16px' }} /> : i + 1}
                </div>
                <span style={styles.stepLabel(step >= i + 1)}>{label}</span>
                {i < 2 && <div style={styles.stepLine(step > i + 1)} />}
              </div>
            ))}
          </div>

          <div style={styles.grid}>
            {/* Form Column */}
            <div style={styles.formCol}>
              <form onSubmit={handleSubmit(onSubmit)}>
                {step === 1 && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={styles.card}>
                    <h2 style={styles.cardTitle}>Shipping Address</h2>
                    <div style={styles.inputGrid}>
                      {/* First Name */}
                      <div style={styles.inputGroup}>
                        <label style={styles.inputLabel}>First Name</label>
                        <input {...register('firstName')} style={styles.input(errors.firstName)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.firstName) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="John" />
                        {errors.firstName && <span style={styles.inputErr}>{errors.firstName.message}</span>}
                      </div>
                      {/* Last Name */}
                      <div style={styles.inputGroup}>
                        <label style={styles.inputLabel}>Last Name</label>
                        <input {...register('lastName')} style={styles.input(errors.lastName)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.lastName) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="Doe" />
                        {errors.lastName && <span style={styles.inputErr}>{errors.lastName.message}</span>}
                      </div>
                      {/* Email */}
                      <div style={styles.inputGroup}>
                        <label style={styles.inputLabel}>Email</label>
                        <input {...register('email')} type="email" style={styles.input(errors.email)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.email) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="john@example.com" />
                        {errors.email && <span style={styles.inputErr}>{errors.email.message}</span>}
                      </div>
                      {/* Phone */}
                      <div style={styles.inputGroup}>
                        <label style={styles.inputLabel}>Phone</label>
                        <input {...register('phone')} type="tel" style={styles.input(errors.phone)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.phone) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="+91 98765 43210" />
                        {errors.phone && <span style={styles.inputErr}>{errors.phone.message}</span>}
                      </div>
                      {/* Address */}
                      <div style={{ ...styles.inputGroup, ...styles.fullSpan }}>
                        <label style={styles.inputLabel}>Address</label>
                        <input {...register('address')} style={styles.input(errors.address)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.address) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="123 Main Street, Apt 4B" />
                        {errors.address && <span style={styles.inputErr}>{errors.address.message}</span>}
                      </div>
                      {/* City */}
                      <div style={styles.inputGroup}>
                        <label style={styles.inputLabel}>City</label>
                        <input {...register('city')} style={styles.input(errors.city)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.city) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="Mumbai" />
                      </div>
                      {/* State */}
                      <div style={styles.inputGroup}>
                        <label style={styles.inputLabel}>State</label>
                        <input {...register('state')} style={styles.input(errors.state)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.state) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="Maharashtra" />
                      </div>
                      {/* Pincode */}
                      <div style={styles.inputGroup}>
                        <label style={styles.inputLabel}>Pincode</label>
                        <input {...register('pincode')} style={styles.input(errors.pincode)}
                          onFocus={e => { e.target.style.borderColor = '#1a1a1a'; e.target.style.background = '#fff'; }}
                          onBlur={e => { if(!errors.pincode) { e.target.style.borderColor = '#eee'; e.target.style.background = '#fafafa'; }}}
                          placeholder="400001" />
                      </div>
                    </div>
                    <button type="submit" style={styles.primaryBtn}
                      onMouseEnter={e => e.currentTarget.style.background = '#333'}
                      onMouseLeave={e => e.currentTarget.style.background = '#1a1a1a'}>
                      Continue to Payment
                      <HiOutlineCreditCard style={{ width: '18px', height: '18px' }} />
                    </button>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={styles.card}>
                    <h2 style={styles.cardTitle}>Payment Method</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {[
                        { id: 'razorpay', label: 'Razorpay', desc: 'UPI, Cards, Net Banking, Wallets', icon: '💳' },
                        { id: 'stripe', label: 'Stripe', desc: 'International Cards', icon: '🌐' },
                        { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when delivered', icon: '💵' },
                      ].map(method => (
                        <button key={method.id} type="button" onClick={() => setPaymentMethod(method.id)}
                          style={styles.paymentOption(paymentMethod === method.id)}>
                          <span style={{ fontSize: '24px' }}>{method.icon}</span>
                          <div style={{ flex: 1 }}>
                            <p style={{ fontSize: '14px', fontWeight: 600, color: '#1a1a1a', marginBottom: '2px' }}>{method.label}</p>
                            <p style={{ fontSize: '12px', color: '#999' }}>{method.desc}</p>
                          </div>
                          <div style={styles.paymentRadio(paymentMethod === method.id)}>
                            {paymentMethod === method.id && <div style={styles.paymentDot} />}
                          </div>
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '28px' }}>
                      <button type="button" onClick={() => setStep(1)} style={styles.secondaryBtn}
                        onMouseEnter={e => e.currentTarget.style.background = '#f9f9f9'}
                        onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
                        Back
                      </button>
                      <button type="submit" disabled={loading} style={{ ...styles.payBtn, opacity: loading ? 0.6 : 1 }}
                        onMouseEnter={e => { if(!loading) e.currentTarget.style.background = '#333'; }}
                        onMouseLeave={e => e.currentTarget.style.background = '#1a1a1a'}>
                        {loading ? (
                          <>
                            <svg style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} viewBox="0 0 24 24" fill="none">
                              <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Processing...
                          </>
                        ) : (
                          <>
                            <HiOutlineLockClosed style={{ width: '16px', height: '16px' }} />
                            Pay ₹{grandTotal.toLocaleString()}
                          </>
                        )}
                      </button>
                    </div>
                  </motion.div>
                )}
              </form>
            </div>

            {/* Order Summary */}
            <div style={styles.summaryCol}>
              <div style={styles.summaryCard}>
                <h2 style={styles.summaryTitle}>Order Summary</h2>
                <div>
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} style={styles.itemRow}>
                      <img src={product.thumbnail} alt={product.name} style={styles.itemImg} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={styles.itemName}>{product.name}</p>
                        <p style={styles.itemQty}>Qty: {quantity} · {product.color}</p>
                      </div>
                      <span style={styles.itemPrice}>₹{(product.price * quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div style={styles.divider} />
                <div style={styles.summaryRow}><span>Subtotal</span><span style={{ color: '#1a1a1a', fontWeight: 600 }}>₹{subtotal.toLocaleString()}</span></div>
                {discount > 0 && <div style={styles.summaryRow}><span style={{ color: '#28a745' }}>Discount</span><span style={{ color: '#28a745', fontWeight: 600 }}>-₹{discount.toLocaleString()}</span></div>}
                <div style={styles.summaryRow}><span>Shipping</span><span style={{ color: shipping === 0 ? '#28a745' : '#1a1a1a', fontWeight: 600 }}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
                <div style={styles.totalRow}>
                  <span style={styles.totalLabel}>Total</span>
                  <span style={styles.totalAmount}>₹{grandTotal.toLocaleString()}</span>
                </div>
                <div style={styles.secureBadge}>
                  <HiOutlineLockClosed style={{ width: '14px', height: '14px' }} />
                  Secure & encrypted checkout
                </div>
              </div>
            </div>
          </div>

          {/* Trust Strip */}
          <div style={styles.trustStrip}>
            <div style={styles.trustItem}><HiOutlineTruck style={{ width: '18px', height: '18px' }} /> Free shipping on ₹1,500+</div>
            <div style={styles.trustItem}><HiOutlineShieldCheck style={{ width: '18px', height: '18px' }} /> 1 year warranty</div>
            <div style={styles.trustItem}><span>↩️</span> 14-day easy returns</div>
            <div style={styles.trustItem}><span>🔒</span> 100% secure payment</div>
          </div>
        </div>
      </div>
    </>
  );
}
