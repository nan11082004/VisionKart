/* VisionKart Brand Constants */

export const BRAND = {
  name: 'VisionKart',
  tagline: 'See Better, Look Better',
  description: 'Premium Eyewear E-Commerce Platform with AI-Powered Virtual Try-On',
  year: new Date().getFullYear(),
};

export const COLORS = {
  primary: '#0A1E5E',
  primaryLight: '#1a3a8f',
  secondary: '#00C7C7',
  secondaryLight: '#33d4d4',
  accent: '#111111',
};

export const NAV_LINKS = [
  { label: 'Eyeglasses', href: '/eyeglasses', hasMenu: true },
  { label: 'Sunglasses', href: '/sunglasses', hasMenu: true },
  { label: 'Contact Lenses', href: '/contact-lenses', hasMenu: true },
  { label: 'Kids Glasses', href: '/kids', hasMenu: true },
  { label: 'Try AR', href: '/try-on', hasMenu: false, isSpecial: true },
];

export const MEGA_MENU_DATA = {
  eyeglasses: {
    title: 'Eyeglasses',
    categories: [
      {
        heading: 'By Shape',
        links: [
          { label: 'Rectangle', href: '/eyeglasses?shape=rectangle' },
          { label: 'Square', href: '/eyeglasses?shape=square' },
          { label: 'Round', href: '/eyeglasses?shape=round' },
          { label: 'Cat Eye', href: '/eyeglasses?shape=cat-eye' },
          { label: 'Geometric', href: '/eyeglasses?shape=geometric' },
          { label: 'Aviator', href: '/eyeglasses?shape=aviator' },
          { label: 'Wayfarer', href: '/eyeglasses?shape=wayfarer' },
          { label: 'Oval', href: '/eyeglasses?shape=oval' },
        ],
      },
      {
        heading: 'By Gender',
        links: [
          { label: 'Men', href: '/eyeglasses?gender=men' },
          { label: 'Women', href: '/eyeglasses?gender=women' },
          { label: 'Unisex', href: '/eyeglasses?gender=unisex' },
          { label: 'Kids', href: '/kids' },
        ],
      },
      {
        heading: 'By Brand',
        links: [
          { label: 'Vincent Chase', href: '/eyeglasses?brand=vincent-chase' },
          { label: 'John Jacobs', href: '/eyeglasses?brand=john-jacobs' },
          { label: 'Lenskart Air', href: '/eyeglasses?brand=lenskart-air' },
          { label: 'OwnDays', href: '/eyeglasses?brand=owndays' },
          { label: 'Hustlr', href: '/eyeglasses?brand=hustlr' },
        ],
      },
      {
        heading: 'By Material',
        links: [
          { label: 'Acetate', href: '/eyeglasses?material=acetate' },
          { label: 'Metal', href: '/eyeglasses?material=metal' },
          { label: 'Titanium', href: '/eyeglasses?material=titanium' },
          { label: 'TR-90', href: '/eyeglasses?material=tr90' },
          { label: 'Carbon Fiber', href: '/eyeglasses?material=carbon-fiber' },
        ],
      },
      {
        heading: 'By Price',
        links: [
          { label: 'Under ₹1000', href: '/eyeglasses?maxPrice=1000' },
          { label: '₹1000 - ₹2000', href: '/eyeglasses?minPrice=1000&maxPrice=2000' },
          { label: '₹2000 - ₹5000', href: '/eyeglasses?minPrice=2000&maxPrice=5000' },
          { label: 'Premium (₹5000+)', href: '/eyeglasses?minPrice=5000' },
        ],
      },
    ],
    featured: {
      title: 'New Arrivals',
      description: 'Explore our latest collection of premium eyeglasses',
      image: '/products/specs2.png',
      href: '/eyeglasses?sort=newest',
    },
  },
  sunglasses: {
    title: 'Sunglasses',
    categories: [
      {
        heading: 'By Shape',
        links: [
          { label: 'Aviator', href: '/sunglasses?shape=aviator' },
          { label: 'Wayfarer', href: '/sunglasses?shape=wayfarer' },
          { label: 'Round', href: '/sunglasses?shape=round' },
          { label: 'Cat Eye', href: '/sunglasses?shape=cat-eye' },
          { label: 'Sports', href: '/sunglasses?shape=sports' },
          { label: 'Oversized', href: '/sunglasses?shape=oversized' },
          { label: 'Clubmaster', href: '/sunglasses?shape=clubmaster' },
        ],
      },
      {
        heading: 'By Gender',
        links: [
          { label: 'Men', href: '/sunglasses?gender=men' },
          { label: 'Women', href: '/sunglasses?gender=women' },
          { label: 'Unisex', href: '/sunglasses?gender=unisex' },
        ],
      },
      {
        heading: 'By Brand',
        links: [
          { label: 'Vincent Chase', href: '/sunglasses?brand=vincent-chase' },
          { label: 'John Jacobs', href: '/sunglasses?brand=john-jacobs' },
          { label: 'Hustlr', href: '/sunglasses?brand=hustlr' },
        ],
      },
      {
        heading: 'By Type',
        links: [
          { label: 'Polarized', href: '/sunglasses?type=polarized' },
          { label: 'UV Protection', href: '/sunglasses?type=uv-protection' },
          { label: 'Mirror Lens', href: '/sunglasses?type=mirror' },
          { label: 'Gradient', href: '/sunglasses?type=gradient' },
        ],
      },
    ],
    featured: {
      title: 'Summer Collection',
      description: 'Beat the heat with our premium sunglasses',
      image: '/products/specs6.png',
      href: '/sunglasses?collection=summer',
    },
  },
  'contact-lenses': {
    title: 'Contact Lenses',
    categories: [
      {
        heading: 'By Type',
        links: [
          { label: 'Daily Disposable', href: '/contact-lenses?type=daily' },
          { label: 'Monthly', href: '/contact-lenses?type=monthly' },
          { label: 'Yearly', href: '/contact-lenses?type=yearly' },
          { label: 'Toric (Astigmatism)', href: '/contact-lenses?type=toric' },
          { label: 'Multifocal', href: '/contact-lenses?type=multifocal' },
        ],
      },
      {
        heading: 'Colored Lenses',
        links: [
          { label: 'Blue', href: '/contact-lenses?color=blue' },
          { label: 'Green', href: '/contact-lenses?color=green' },
          { label: 'Brown', href: '/contact-lenses?color=brown' },
          { label: 'Grey', href: '/contact-lenses?color=grey' },
          { label: 'Hazel', href: '/contact-lenses?color=hazel' },
        ],
      },
      {
        heading: 'By Brand',
        links: [
          { label: 'Bausch & Lomb', href: '/contact-lenses?brand=bausch-lomb' },
          { label: 'Alcon', href: '/contact-lenses?brand=alcon' },
          { label: 'Johnson & Johnson', href: '/contact-lenses?brand=jnj' },
          { label: 'CooperVision', href: '/contact-lenses?brand=coopervision' },
        ],
      },
    ],
    featured: {
      title: 'Color Lenses',
      description: 'Transform your look with premium colored lenses',
      image: '/products/perfect_frame_clean.png',
      href: '/contact-lenses?type=colored',
    },
  },
  kids: {
    title: 'Kids Glasses',
    categories: [
      {
        heading: 'By Age',
        links: [
          { label: '3-6 Years', href: '/kids?age=3-6' },
          { label: '7-10 Years', href: '/kids?age=7-10' },
          { label: '11-14 Years', href: '/kids?age=11-14' },
        ],
      },
      {
        heading: 'By Type',
        links: [
          { label: 'Eyeglasses', href: '/kids?type=eyeglasses' },
          { label: 'Sunglasses', href: '/kids?type=sunglasses' },
          { label: 'Blue Light Blocking', href: '/kids?type=blue-light' },
        ],
      },
      {
        heading: 'Features',
        links: [
          { label: 'Flexible Frames', href: '/kids?feature=flexible' },
          { label: 'Scratch Resistant', href: '/kids?feature=scratch-resistant' },
          { label: 'Light Weight', href: '/kids?feature=lightweight' },
        ],
      },
    ],
    featured: {
      title: 'Kids Collection',
      description: 'Durable, fun, and safe eyewear for little ones',
      image: '/products/s8.png',
      href: '/kids',
    },
  },
};

export const FOOTER_LINKS = {
  company: [
    { label: 'About Us', href: '/about' },
    { label: 'Our Story', href: '/about#story' },
    { label: 'Careers', href: '/careers' },
    { label: 'Press', href: '/press' },
    { label: 'Blog', href: '/blog' },
  ],
  help: [
    { label: 'FAQ', href: '/faq' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'Store Locator', href: '/stores' },
    { label: 'Shipping', href: '/shipping' },
    { label: 'Returns', href: '/returns' },
  ],
  legal: [
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Cookie Policy', href: '/cookies' },
    { label: 'Accessibility', href: '/accessibility' },
  ],
  social: [
    { label: 'Instagram', href: 'https://instagram.com', icon: 'instagram' },
    { label: 'Twitter', href: 'https://twitter.com', icon: 'twitter' },
    { label: 'Facebook', href: 'https://facebook.com', icon: 'facebook' },
    { label: 'YouTube', href: 'https://youtube.com', icon: 'youtube' },
  ],
};

export const HERO_SLIDES = [
  {
    id: 1,
    title: 'See the World\nDifferently',
    subtitle: 'Premium eyewear crafted for your unique style',
    cta: 'Explore Collection',
    href: '/eyeglasses',
    gradient: 'linear-gradient(135deg, #0A1E5E 0%, #1a3a8f 50%, #00C7C7 100%)',
    image: 'https://images.unsplash.com/photo-1574258495973-f7977603b6d2?w=1200&h=600&fit=crop',
  },
  {
    id: 2,
    title: 'Virtual Try-On\nPowered by AI',
    subtitle: 'Try glasses from the comfort of your home using AR technology',
    cta: 'Try AR',
    href: '/try-on',
    gradient: 'linear-gradient(135deg, #111111 0%, #333333 50%, #0A1E5E 100%)',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=1200&h=600&fit=crop',
  },
  {
    id: 3,
    title: 'Summer\nSunglasses',
    subtitle: 'Protect your eyes with style. Up to 60% off on select styles.',
    cta: 'Shop Sunglasses',
    href: '/sunglasses',
    gradient: 'linear-gradient(135deg, #00C7C7 0%, #009e9e 50%, #0A1E5E 100%)',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=1200&h=600&fit=crop',
  },
];

export const CATEGORIES = [
  { id: 'eyeglasses', label: 'Eyeglasses', icon: '👓', href: '/eyeglasses', count: '2000+' },
  { id: 'sunglasses', label: 'Sunglasses', icon: '🕶️', href: '/sunglasses', count: '1500+' },
  { id: 'contact-lenses', label: 'Contact Lenses', icon: '👁️', href: '/contact-lenses', count: '500+' },
  { id: 'computer-glasses', label: 'Computer Glasses', icon: '💻', href: '/eyeglasses?type=computer', count: '800+' },
  { id: 'kids', label: 'Kids Glasses', icon: '🧒', href: '/kids', count: '300+' },
  { id: 'power-sunglasses', label: 'Power Sunglasses', icon: '⚡', href: '/sunglasses?type=power', count: '400+' },
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Priya Sharma',
    role: 'Fashion Designer',
    rating: 5,
    text: 'VisionKart completely changed how I shop for glasses. The virtual try-on is incredibly accurate — I found my perfect frames without leaving home!',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 2,
    name: 'Rahul Verma',
    role: 'Software Engineer',
    rating: 5,
    text: 'The blue light blocking glasses from VisionKart have been a game changer for my long coding sessions. Excellent quality and fast delivery.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 3,
    name: 'Ananya Patel',
    role: 'Photographer',
    rating: 5,
    text: 'I\'ve never experienced such premium quality eyewear at these prices. The 360° product viewer helped me choose the perfect pair.',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
  },
  {
    id: 4,
    name: 'Vikram Singh',
    role: 'Entrepreneur',
    rating: 4,
    text: 'Fantastic collection of sunglasses. The polarized lenses are top-notch. Customer service was also very responsive.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
  },
];

export const BRANDS = [
  { id: 'vincent-chase', name: 'Vincent Chase', logo: 'VC' },
  { id: 'john-jacobs', name: 'John Jacobs', logo: 'JJ' },
  { id: 'lenskart-air', name: 'Lenskart Air', logo: 'LA' },
  { id: 'owndays', name: 'OwnDays', logo: 'OD' },
  { id: 'hustlr', name: 'Hustlr', logo: 'H' },
];
