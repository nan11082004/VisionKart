import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineMail, HiOutlinePhone, HiArrowRight, HiCheckCircle, HiBadgeCheck } from 'react-icons/hi';
import { FaInstagram, FaTwitter, FaFacebookF, FaYoutube } from 'react-icons/fa';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

function NewsletterJoinList() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState([]);
  const [status, setStatus] = useState(''); // 'success' | 'duplicate' | 'error' | ''
  const [loading, setLoading] = useState(false);

  // Fetch existing waitlist from MongoDB on mount
  useEffect(() => {
    fetch(`${API_BASE}/waitlist`, { headers: { 'Accept': 'application/json' } })
      .then(r => r.json())
      .then(json => {
        if (json.success && Array.isArray(json.data)) {
          setJoined(json.data.map(e => ({
            email: e.email,
            joinedAt: new Date(e.joined_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
          })));
        }
      })
      .catch(() => {}); // silently ignore if API down
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;

    setLoading(true);
    setStatus('');

    try {
      const res = await fetch(`${API_BASE}/waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });

      const json = await res.json();

      if (res.status === 422 && json.duplicate) {
        setStatus('duplicate');
        setTimeout(() => setStatus(''), 3500);
        return;
      }

      if (!res.ok || !json.success) {
        setStatus('error');
        setTimeout(() => setStatus(''), 3500);
        return;
      }

      // Successfully saved to MongoDB — prepend to list
      const newEntry = {
        email: trimmed,
        joinedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      };
      setJoined(prev => [newEntry, ...prev]);
      setEmail('');
      setStatus('success');
      setTimeout(() => setStatus(''), 4000);

    } catch {
      setStatus('error');
      setTimeout(() => setStatus(''), 3500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lg:w-5/12">
      <h3 style={{ fontFamily: '"DM Serif Display", Georgia, serif', fontSize: '36px', letterSpacing: '-0.02em', marginBottom: '16px', lineHeight: 1.1 }}>
        Stay in the clear.
      </h3>
      <p className="text-[#a0a0a0] mb-6 text-[15px] max-w-md leading-relaxed" style={{ fontFamily: '"DM Sans", sans-serif' }}>
        Join our exclusive list to get updates on new launches, special offers, and more.
      </p>

      {/* Email join form */}
      <form className="flex gap-3 mb-5" onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          disabled={loading}
          className="flex-1 px-5 py-4 rounded-full bg-[#1e1e1e] border-none text-[15px] text-white placeholder-[#777] focus:outline-none focus:ring-2 focus:ring-white transition-all disabled:opacity-60"
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-14 h-14 rounded-full bg-white text-[#111] flex items-center justify-center hover:bg-gray-200 transition-colors flex-shrink-0 disabled:opacity-60"
        >
          {loading
            ? <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
            : <HiArrowRight className="w-5 h-5" />
          }
        </button>
      </form>

      {/* Feedback banners */}
      {status === 'success' && (
        <div className="flex items-center gap-2 mb-4 px-4 py-2.5 bg-green-900/40 border border-green-600/40 rounded-xl text-green-400 text-[13px]">
          <HiCheckCircle className="w-4 h-4 flex-shrink-0" />
          You're on the list! Saved to MongoDB. ✓
        </div>
      )}
      {status === 'duplicate' && (
        <div className="flex items-center gap-2 mb-4 px-4 py-2.5 bg-yellow-900/30 border border-yellow-600/40 rounded-xl text-yellow-400 text-[13px]">
          This email is already on the list.
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-center gap-2 mb-4 px-4 py-2.5 bg-red-900/30 border border-red-600/40 rounded-xl text-red-400 text-[13px]">
          Could not save. Please try again.
        </div>
      )}

      {/* Whitelisted emails list from MongoDB */}
      {joined.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <HiBadgeCheck className="w-4 h-4 text-[#a0a0a0]" />
            <span className="text-[12px] text-[#666] uppercase tracking-wider" style={{ fontFamily: '"DM Sans", sans-serif' }}>
              {joined.length} {joined.length === 1 ? 'member' : 'members'} joined
            </span>
          </div>
          <div className="max-h-36 overflow-y-auto pr-1 space-y-2" style={{ scrollbarWidth: 'thin', scrollbarColor: '#333 transparent' }}>
            {joined.map((entry, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-2 rounded-xl bg-[#1e1e1e]">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-full bg-[#2a2a2a] flex items-center justify-center flex-shrink-0">
                    <span className="text-[11px] text-[#a0a0a0] font-semibold">{entry.email[0].toUpperCase()}</span>
                  </div>
                  <span className="text-[13px] text-[#ccc] truncate" style={{ fontFamily: '"DM Sans", sans-serif' }}>{entry.email}</span>
                </div>
                <span className="text-[11px] text-[#555] flex-shrink-0 ml-2">{entry.joinedAt}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-white pt-20 pb-6 font-sans">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Top Section: Newsletter & Brand Info */}
        <div className="flex flex-col lg:flex-row justify-between gap-16 mb-20">
          {/* Whitelisted Email Join List */}
          <NewsletterJoinList />

          {/* Contact Cards */}
          <div className="lg:w-6/12 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-[#1e1e1e] p-8 rounded-2xl">
              <HiOutlinePhone className="w-6 h-6 text-white mb-4" />
              <h4 className="text-white font-semibold text-[15px] mb-2" style={{ fontFamily: '"DM Sans", sans-serif' }}>Call Us</h4>
              <p className="text-[#a0a0a0] text-[13px] mb-4" style={{ fontFamily: '"DM Sans", sans-serif' }}>Mon–Sat, 10 AM – 7 PM</p>
              <a href="tel:9999899998" className="text-white text-[15px] hover:underline" style={{ fontFamily: '"DM Sans", sans-serif' }}>99998 99998</a>
            </div>
            <div className="bg-[#1e1e1e] p-8 rounded-2xl">
              <HiOutlineMail className="w-6 h-6 text-white mb-4" />
              <h4 className="text-white font-semibold text-[15px] mb-2" style={{ fontFamily: '"DM Sans", sans-serif' }}>Email Us</h4>
              <p className="text-[#a0a0a0] text-[13px] mb-4" style={{ fontFamily: '"DM Sans", sans-serif' }}>We usually reply within 24 hours.</p>
              <a href="mailto:support@visionkart.com" className="text-white text-[15px] hover:underline" style={{ fontFamily: '"DM Sans", sans-serif' }}>support@visionkart.com</a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#333] mb-16" />

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-20">
          <div>
            <h4 className="text-white font-bold text-[13px] uppercase tracking-widest mb-6" style={{ fontFamily: '"DM Sans", sans-serif' }}>Shop</h4>
            <ul className="space-y-4">
              {['Eyeglasses', 'Sunglasses', 'Contact Lenses', 'Kids Glasses', 'Virtual Try-On'].map(l => (
                <li key={l}><a href="#" className="text-[14px] text-[#a0a0a0] hover:text-white transition-colors" style={{ fontFamily: '"DM Sans", sans-serif' }}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-[13px] uppercase tracking-widest mb-6" style={{ fontFamily: '"DM Sans", sans-serif' }}>Company</h4>
            <ul className="space-y-4">
              {['About Us', 'Our Story', 'Careers', 'Press', 'Blog'].map(l => (
                <li key={l}><a href="#" className="text-[14px] text-[#a0a0a0] hover:text-white transition-colors" style={{ fontFamily: '"DM Sans", sans-serif' }}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-[13px] uppercase tracking-widest mb-6" style={{ fontFamily: '"DM Sans", sans-serif' }}>Support</h4>
            <ul className="space-y-4">
              {['FAQ', 'Track Order', 'Store Locator', 'Shipping Info', 'Returns & Exchanges'].map(l => (
                <li key={l}><a href="#" className="text-[14px] text-[#a0a0a0] hover:text-white transition-colors" style={{ fontFamily: '"DM Sans", sans-serif' }}>{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold text-[13px] uppercase tracking-widest mb-6" style={{ fontFamily: '"DM Sans", sans-serif' }}>Legal</h4>
            <ul className="space-y-4">
              {['Terms of Service', 'Privacy Policy', 'Cookie Policy', 'Accessibility'].map(l => (
                <li key={l}><a href="#" className="text-[14px] text-[#a0a0a0] hover:text-white transition-colors" style={{ fontFamily: '"DM Sans", sans-serif' }}>{l}</a></li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-6 border-t border-[#333]">
          {/* Brand & Copyright */}
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
                <span className="font-bold text-[#111] text-[10px]">VK</span>
              </div>
              <span className="font-bold text-[15px] text-white">VisionKart</span>
            </Link>
            <span className="text-[#666] hidden md:inline">|</span>
            <p className="text-[13px] text-[#666]" style={{ fontFamily: '"DM Sans", sans-serif' }}>
              © {new Date().getFullYear()} VisionKart. All rights reserved.
            </p>
          </div>

          {/* Social Icons */}
          <div className="flex gap-5">
            {[FaInstagram, FaTwitter, FaFacebookF, FaYoutube].map((Icon, i) => (
              <a key={i} href="#" className="text-[#a0a0a0] hover:text-white transition-colors">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
