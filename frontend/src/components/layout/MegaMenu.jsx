import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function MegaMenu({ data, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      /*
       * Positioning strategy:
       *  - `absolute` relative to the <nav> (which is `relative`)
       *  - `top-full` = directly below the nav bar
       *  - We use a large negative left + 100vw to span the full viewport width,
       *    then center content with an inner container-vk. This avoids the
       *    "centered on nav element" misalignment problem entirely.
       */
      style={{ left: '50%', transform: 'translateX(-50%)', width: '820px', maxWidth: '90vw' }}
      className="absolute top-full mt-1.5 bg-white rounded-2xl border border-neutral-100 shadow-[0_20px_60px_rgba(0,0,0,0.12)] p-8 z-50 overflow-hidden"
      onMouseLeave={onClose}
    >
      <div className="flex gap-10">
        {/* Category Columns */}
        <div className="flex-1 grid grid-cols-3 gap-x-8 gap-y-0">
          {data.categories?.slice(0, 6).map((category, idx) => (
            <div key={idx} className="min-w-0">
              <h4 className="text-[11px] font-bold text-primary uppercase tracking-widest mb-3 mt-0">
                {category.heading}
              </h4>
              <ul className="space-y-2">
                {category.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <Link
                      to={link.href}
                      onClick={onClose}
                      className="text-[13px] text-neutral-500 hover:text-primary hover:translate-x-0.5 transition-all duration-150 inline-block leading-snug"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="w-px bg-neutral-100 self-stretch flex-shrink-0" />

        {/* Featured Card */}
        {data.featured && (
          <Link
            to={data.featured.href}
            onClick={onClose}
            className="w-[200px] flex-shrink-0 group"
          >
            <div className="aspect-[3/2] overflow-hidden rounded-xl bg-neutral-50">
              <img
                src={data.featured.image}
                alt={data.featured.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div className="mt-3">
              <h4 className="font-display font-bold text-sm text-accent group-hover:text-primary transition-colors leading-snug">
                {data.featured.title}
              </h4>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{data.featured.description}</p>
              <span className="text-xs font-semibold text-secondary mt-2 inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Shop Now
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
