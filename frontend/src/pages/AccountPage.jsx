import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import {
  HiOutlineUser, HiOutlineShoppingBag, HiOutlineHeart,
  HiOutlineLocationMarker, HiOutlineLogout, HiOutlinePencil,
  HiOutlinePhone, HiOutlineMail, HiOutlineShieldCheck,
} from 'react-icons/hi';
import { useAuthStore, useCartStore, useWishlistStore } from '@/store';

const NAV = [
  { id: 'profile',   label: 'My Profile',      icon: HiOutlineUser },
  { id: 'orders',    label: 'My Orders',        icon: HiOutlineShoppingBag },
  { id: 'wishlist',  label: 'Saved Items',      icon: HiOutlineHeart },
  { id: 'addresses', label: 'Saved Addresses',  icon: HiOutlineLocationMarker },
  { id: 'security',  label: 'Security',         icon: HiOutlineShieldCheck },
];

export default function AccountPage() {
  const { user, logout, updateProfile, token } = useAuthStore();
  const { items: cartItems } = useCartStore();
  const { items: wishItems } = useWishlistStore();
  const navigate = useNavigate();
  const [active, setActive] = useState('profile');
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      if (token && !token.startsWith('local-token-')) {
        const res = await fetch('http://127.0.0.1:8000/api/v1/users/me', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ name, phone }),
        });
        
        const json = await res.json();
        if (res.ok && json.success) {
          updateProfile({ name, phone });
        } else {
          updateProfile({ name, phone });
        }
      } else {
        const users = JSON.parse(localStorage.getItem('vk_local_users') || '[]');
        const updatedUsers = users.map(u => u.email === user.email ? { ...u, name, phone } : u);
        localStorage.setItem('vk_local_users', JSON.stringify(updatedUsers));
        updateProfile({ name, phone });
      }
      setEditing(false);
    } catch (err) {
      updateProfile({ name, phone });
      setEditing(false);
    } finally {
      setLoading(false);
    }
  };

  // Redirect to login if not logged in
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">👓</div>
          <h1 className="text-2xl font-bold text-[#000042] mb-2">Sign in to view your account</h1>
          <p className="text-neutral-500 mb-6">You need to be logged in to access this page.</p>
          <div className="flex gap-3 justify-center">
            <Link to="/login" className="px-6 py-3 bg-[#000042] text-white rounded-xl font-semibold hover:bg-[#00bac6] transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="px-6 py-3 border-2 border-[#000042] text-[#000042] rounded-xl font-semibold hover:bg-neutral-50 transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const avatar = user.name?.charAt(0).toUpperCase() || 'U';

  return (
    <>
      <Helmet>
        <title>My Account — VisionKart</title>
      </Helmet>

      <div className="min-h-screen bg-neutral-50">
        {/* Header Banner */}
        <div className="bg-[#000042] py-10 px-4">
          <div className="container-vk flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-[#00bac6] flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {avatar}
            </div>
            <div>
              <h1 className="text-white text-2xl font-bold">{user.name}</h1>
              <p className="text-white/60 text-sm mt-0.5">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="container-vk py-8">
          <div className="flex gap-6 items-start flex-col md:flex-row">

            {/* ── Sidebar ── */}
            <aside className="w-full md:w-56 flex-shrink-0">
              <nav className="bg-white rounded-2xl shadow-sm border border-neutral-100 overflow-hidden">
                {NAV.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setActive(id)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-colors text-left
                      ${active === id
                        ? 'bg-[#000042] text-white'
                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-[#000042]'
                      }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {label}
                  </button>
                ))}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors border-t border-neutral-100"
                >
                  <HiOutlineLogout className="w-5 h-5" />
                  Sign Out
                </button>
              </nav>
            </aside>

            {/* ── Main Content ── */}
            <main className="flex-1 min-w-0">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >

                {/* ─── Profile Tab ─── */}
                {active === 'profile' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-lg font-bold text-[#000042]">Personal Information</h2>
                      <button
                        onClick={() => setEditing(e => !e)}
                        className="flex items-center gap-1.5 text-sm font-medium text-[#00bac6] hover:text-[#000042] transition-colors"
                      >
                        <HiOutlinePencil className="w-4 h-4" />
                        {editing ? 'Cancel' : 'Edit'}
                      </button>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">Full Name</label>
                        {editing
                          ? <input value={name} onChange={e => setName(e.target.value)}
                              className="w-full px-4 py-2.5 border-2 border-[#00bac6] rounded-xl text-sm focus:outline-none" />
                          : <div className="flex items-center gap-3 py-2.5 px-4 bg-neutral-50 rounded-xl">
                              <HiOutlineUser className="w-5 h-5 text-neutral-400" />
                              <span className="text-sm text-neutral-700">{user.name}</span>
                            </div>
                        }
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">Email Address</label>
                        <div className="flex items-center gap-3 py-2.5 px-4 bg-neutral-50 rounded-xl">
                          <HiOutlineMail className="w-5 h-5 text-neutral-400" />
                          <span className="text-sm text-neutral-700">{user.email}</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1.5">Phone Number</label>
                        {editing
                          ? <input value={phone} onChange={e => setPhone(e.target.value)}
                              className="w-full px-4 py-2.5 border-2 border-[#00bac6] rounded-xl text-sm focus:outline-none" />
                          : <div className="flex items-center gap-3 py-2.5 px-4 bg-neutral-50 rounded-xl">
                              <HiOutlinePhone className="w-5 h-5 text-neutral-400" />
                              <span className="text-sm text-neutral-700">{user.phone || 'Not set'}</span>
                            </div>
                        }
                      </div>

                      {editing && (
                        <button
                          onClick={handleSave}
                          disabled={loading}
                          className="w-full py-3 bg-[#000042] text-white font-semibold rounded-xl hover:bg-[#00bac6] disabled:opacity-50 transition-colors text-sm"
                        >
                          {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                      )}
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-neutral-100">
                      {[
                        { label: 'Orders', value: '0', icon: '📦' },
                        { label: 'Wishlist', value: String(wishItems?.length || 0), icon: '❤️' },
                        { label: 'Cart Items', value: String(cartItems?.length || 0), icon: '🛍️' },
                      ].map(s => (
                        <div key={s.label} className="text-center p-4 bg-neutral-50 rounded-xl">
                          <div className="text-2xl mb-1">{s.icon}</div>
                          <div className="text-2xl font-bold text-[#000042]">{s.value}</div>
                          <div className="text-xs text-neutral-400 mt-0.5">{s.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ─── Orders Tab ─── */}
                {active === 'orders' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
                    <h2 className="text-lg font-bold text-[#000042] mb-6">My Orders</h2>
                    <div className="text-center py-16">
                      <div className="text-6xl mb-4">📦</div>
                      <h3 className="text-lg font-semibold text-neutral-600 mb-2">No orders yet</h3>
                      <p className="text-neutral-400 text-sm mb-6">When you place an order, it will appear here.</p>
                      <Link to="/eyeglasses"
                        className="inline-block px-6 py-3 bg-[#000042] text-white rounded-xl font-semibold text-sm hover:bg-[#00bac6] transition-colors">
                        Shop Now
                      </Link>
                    </div>
                  </div>
                )}

                {/* ─── Wishlist Tab ─── */}
                {active === 'wishlist' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
                    <h2 className="text-lg font-bold text-[#000042] mb-6">Saved Items ({wishItems?.length || 0})</h2>
                    {wishItems?.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {wishItems.map(item => (
                          <Link key={item.id} to={`/product/${item.slug}`}
                            className="border border-neutral-100 rounded-xl p-3 hover:shadow-md transition-shadow">
                            <img src={item.thumbnail} alt={item.name} className="w-full aspect-square object-contain bg-neutral-50 rounded-lg mb-2" />
                            <p className="text-xs font-semibold text-neutral-700 truncate">{item.name}</p>
                            <p className="text-xs text-[#000042] font-bold mt-0.5">₹{item.price?.toLocaleString()}</p>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <div className="text-6xl mb-4">❤️</div>
                        <h3 className="text-lg font-semibold text-neutral-600 mb-2">Nothing saved yet</h3>
                        <p className="text-neutral-400 text-sm mb-6">Tap the heart icon on any product to save it here.</p>
                        <Link to="/eyeglasses"
                          className="inline-block px-6 py-3 bg-[#000042] text-white rounded-xl font-semibold text-sm hover:bg-[#00bac6] transition-colors">
                          Browse Eyeglasses
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* ─── Addresses Tab ─── */}
                {active === 'addresses' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
                    <h2 className="text-lg font-bold text-[#000042] mb-6">Saved Addresses</h2>
                    <div className="text-center py-16">
                      <div className="text-6xl mb-4">📍</div>
                      <h3 className="text-lg font-semibold text-neutral-600 mb-2">No addresses saved</h3>
                      <p className="text-neutral-400 text-sm mb-6">Add a delivery address during checkout and it will appear here.</p>
                      <Link to="/checkout"
                        className="inline-block px-6 py-3 bg-[#000042] text-white rounded-xl font-semibold text-sm hover:bg-[#00bac6] transition-colors">
                        Go to Checkout
                      </Link>
                    </div>
                  </div>
                )}

                {/* ─── Security Tab ─── */}
                {active === 'security' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-6">
                    <h2 className="text-lg font-bold text-[#000042] mb-6">Security</h2>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border border-neutral-100 rounded-xl">
                        <div>
                          <p className="text-sm font-semibold text-neutral-700">Password</p>
                          <p className="text-xs text-neutral-400 mt-0.5">Last changed: Never</p>
                        </div>
                        <button className="text-sm font-semibold text-[#00bac6] hover:text-[#000042] transition-colors">
                          Change
                        </button>
                      </div>
                      <div className="flex items-center justify-between p-4 border border-neutral-100 rounded-xl">
                        <div>
                          <p className="text-sm font-semibold text-neutral-700">Account Type</p>
                          <p className="text-xs text-neutral-400 mt-0.5 capitalize">{user.role || 'Customer'}</p>
                        </div>
                        <span className="text-xs px-2.5 py-1 bg-green-50 text-green-600 rounded-full font-semibold">Active</span>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-neutral-100">
                      <button
                        onClick={handleLogout}
                        className="w-full py-3 bg-red-50 text-red-600 font-semibold rounded-xl hover:bg-red-100 transition-colors text-sm flex items-center justify-center gap-2"
                      >
                        <HiOutlineLogout className="w-5 h-5" />
                        Sign Out of VisionKart
                      </button>
                    </div>
                  </div>
                )}

              </motion.div>
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
