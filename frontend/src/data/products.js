/* VisionKart — Product Data using your real spectacle PNGs (no repeats) */

// All 19 real spectacle images you added to /public/products/
const allImages = [
  '/products/r1.png',
  '/products/r2.png',
  '/products/r3.png',
  '/products/r4.png',
  '/products/r5.png',
  '/products/r6.png',
  '/products/r7.png',
  '/products/r8.png',
  '/products/r9.png',
  '/products/r10.png',
  '/products/s7.png',
  '/products/s8.png',
  '/products/s9.png',
  '/products/s10.png',
  '/products/specs1.png',
  '/products/specs3.png',
  '/products/specs4.png',
  '/products/specs6.png',
  '/products/spect2.png',
];

// Front-view transparent PNGs for try-on overlay (shape-mapped fallback)
const tryOnFrameMap = {
  'Rectangle':  '/frames/frame_clear.png',
  'Square':     '/frames/frame_black.png',
  'Round':      '/frames/frame6.png',
  'Cat Eye':    '/frames/frame5.png',
  'Geometric':  '/frames/frame8.png',
  'Aviator':    '/frames/frame4.png',
  'Wayfarer':   '/frames/frame_black.png',
  'Oval':       '/frames/frame6.png',
  'Clubmaster': '/frames/frame7.png',
  'Oversized':  '/frames/frame_tortoise.png',
};

// Direct mapping: each real spectacle photo → best matching front-facing frame PNG
const imageColors = {
  '/products/r1.png': 'Tortoise',
  '/products/r2.png': 'Clear',
  '/products/r3.png': 'Red',
  '/products/r4.png': 'Tortoise',
  '/products/r5.png': 'Tortoise',
  '/products/r6.png': 'Black',
  '/products/r7.png': 'Blue',
  '/products/r8.png': 'Tortoise',
  '/products/r9.png': 'Black',
  '/products/r10.png': 'Black',
  '/products/s7.png': 'Gold',
  '/products/s8.png': 'Gold',
  '/products/s9.png': 'Black',
  '/products/s10.png': 'Black',
  '/products/specs1.png': 'Gold',
  '/products/specs3.png': 'Tortoise',
  '/products/specs4.png': 'Black',
  '/products/specs6.png': 'Black',
  '/products/specs2.png': 'Clear',
  '/products/spect2.png': 'Clear',
};

const imageToFrameMap = {
  '/products/r1.png':     '/frames/frame_tortoise_clean.png',
  '/products/r2.png':     '/frames/frame r2.png',
  '/products/r3.png':     '/frames/frame r3.png',
  '/products/r4.png':     '/frames/frame r4.png',
  '/products/r5.png':     '/frames/frame r5.png',
  '/products/r6.png':     '/frames/frame r6.png',
  '/products/r7.png':     '/frames/frame r7.png',
  '/products/r8.png':     '/frames/frame r8.png',
  '/products/r9.png':     '/frames/frame r9.png',
  '/products/r10.png':    '/frames/frame r10.png',
  '/products/s7.png':     '/frames/frame s7.png',
  '/products/s8.png':     '/frames/frame s8.png',
  '/products/s9.png':     '/frames/frame s9.png',
  '/products/s10.png':    '/frames/frame s10.png',
  '/products/specs1.png': '/frames/frame_clear.png',
  '/products/specs3.png': '/frames/frame_tortoise_clean.png',
  '/products/specs4.png': '/frames/frame spec4.png',
  '/products/specs6.png': '/frames/frfame_spec6.png',
  '/products/specs2.png': '/frames/frame_spec2.png',
  '/products/spect2.png': '/frames/frame_spec2.png',
};

const generateProducts = () => {
  const shapes = ['Rectangle', 'Square', 'Round', 'Cat Eye', 'Geometric', 'Aviator', 'Wayfarer', 'Oval', 'Clubmaster', 'Oversized'];
  const materials = ['Acetate', 'Metal', 'Titanium', 'TR-90', 'Carbon Fiber', 'Stainless Steel'];
  const genders = ['Men', 'Women', 'Unisex'];
  const colors = ['Black', 'Gold', 'Silver', 'Tortoise', 'Blue', 'Red', 'Rose Gold', 'Gunmetal', 'Clear', 'Brown'];
  const sizes = ['Small', 'Medium', 'Large', 'Extra Large'];
  const brands = [
    { id: 'vincent-chase', name: 'Vincent Chase' },
    { id: 'john-jacobs', name: 'John Jacobs' },
    { id: 'lenskart-air', name: 'Lenskart Air' },
    { id: 'owndays', name: 'OwnDays' },
    { id: 'hustlr', name: 'Hustlr' },
  ];

  const nameAdjectives = ['Classic', 'Premium', 'Elegant', 'Modern', 'Sleek', 'Bold', 'Retro', 'Minimal', 'Luxe', 'Signature'];
  const nameNouns = ['Vista', 'Frame', 'Optic', 'Lens', 'Glaze', 'Edge', 'Aura', 'Prism', 'Focus', 'Clarity'];

  const products = [];

  for (let i = 1; i <= 120; i++) {
    // Deterministic picks so they don't change on every refresh
    const brand   = brands[i % brands.length];
    const shape   = shapes[i % shapes.length];
    const material= materials[i % materials.length];
    const gender  = genders[i % genders.length];
    const color = imageColors[allImages[(i - 1) % allImages.length]] || colors[i % colors.length];
    const size    = sizes[i % sizes.length];
    const adj     = nameAdjectives[i % nameAdjectives.length];
    const noun    = nameNouns[(i * 3) % nameNouns.length];
    const price   = 500 + ((i * 137) % 8000);
    const discount= (i % 3 === 0) ? ((i * 7) % 50) + 10 : 0;
    const rating  = parseFloat((3.5 + (i % 15) * 0.1).toFixed(1));
    const reviewCount = 10 + (i * 13) % 490;
    const isNew       = i % 4 === 0;
    const isBestseller= i % 5 === 0;
    const isTrending  = i % 6 === 0;

    const categories = [];
    if (i <= 50)        categories.push('eyeglasses');
    else if (i <= 85)   categories.push('sunglasses');
    else if (i <= 100)  categories.push('contact-lenses');
    else                categories.push('kids');

    // Each product gets exactly ONE unique image from your real spectacle photos
    // 19 images cycle through 120 products — no two adjacent products share the same image
    const thumbnailImg = allImages[(i - 1) % allImages.length];
    // Use the same image for all 4 gallery slots (it's the real product photo)
    const imageSet = [thumbnailImg, thumbnailImg, thumbnailImg, thumbnailImg];

    products.push({
      id: `VK-${String(i).padStart(4, '0')}`,
      name: `${brand.name} ${adj} ${noun}`,
      slug: `${brand.id}-${adj.toLowerCase()}-${noun.toLowerCase()}-${i}`,
      brand,
      category: categories[0],
      shape, material, gender, color, size,
      price,
      originalPrice: discount > 0 ? Math.round(price / (1 - discount / 100)) : price,
      discount,
      currency: '₹',
      rating: parseFloat(rating),
      reviewCount,
      images: imageSet,
      thumbnail: thumbnailImg,
      tryOnImage: imageToFrameMap[thumbnailImg] || tryOnFrameMap[shape] || '/frames/frame1.png',
      isNew, isBestseller, isTrending,
      inStock: Math.random() > 0.1,
      description: `Experience premium comfort and style with the ${brand.name} ${adj} ${noun}. Crafted from high-quality ${material.toLowerCase()}, this ${shape.toLowerCase()} frame features a ${color.toLowerCase()} finish. Perfect for ${gender.toLowerCase() === 'unisex' ? 'everyone' : gender.toLowerCase()}.`,
      features: [
        `${material} frame material`, `${shape} frame shape`, `${color} color`, `${size} size`,
        'Anti-glare coating', 'UV protection', 'Lightweight design', 'Spring hinges',
      ],
      specifications: {
        frameWidth: `${130 + Math.floor(Math.random() * 20)}mm`,
        lensWidth: `${48 + Math.floor(Math.random() * 10)}mm`,
        lensHeight: `${35 + Math.floor(Math.random() * 15)}mm`,
        bridge: `${16 + Math.floor(Math.random() * 6)}mm`,
        templeLength: `${135 + Math.floor(Math.random() * 15)}mm`,
        weight: `${15 + Math.floor(Math.random() * 20)}g`,
      },
      tags: [shape.toLowerCase(), material.toLowerCase(), gender.toLowerCase(), color.toLowerCase()],
    });
  }
  return products;
};

export const products = generateProducts();
export const getProductBySlug = (slug) => products.find(p => p.slug === slug);
export const getProductById = (id) => products.find(p => p.id === id);
export const getFeaturedProducts = () => products.filter(p => p.isBestseller).slice(0, 8);
export const getNewArrivals = () => products.filter(p => p.isNew).slice(0, 8);
export const getTrendingProducts = () => products.filter(p => p.isTrending).slice(0, 8);
export const getProductsByCategory = (category) => products.filter(p => p.category === category);

export const filterProducts = (filters) => {
  let result = [...products];
  if (filters.category) result = result.filter(p => p.category === filters.category);
  if (filters.gender) result = result.filter(p => p.gender.toLowerCase() === filters.gender.toLowerCase());
  if (filters.shape) result = result.filter(p => p.shape.toLowerCase() === filters.shape.toLowerCase());
  if (filters.material) result = result.filter(p => p.material.toLowerCase() === filters.material.toLowerCase());
  if (filters.color) result = result.filter(p => p.color.toLowerCase() === filters.color.toLowerCase());
  if (filters.brand) result = result.filter(p => p.brand.id === filters.brand);
  if (filters.minPrice) result = result.filter(p => p.price >= filters.minPrice);
  if (filters.maxPrice) result = result.filter(p => p.price <= filters.maxPrice);
  if (filters.size) result = result.filter(p => p.size.toLowerCase() === filters.size.toLowerCase());
  if (filters.inStock) result = result.filter(p => p.inStock);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter(p => p.name.toLowerCase().includes(q) || p.brand.name.toLowerCase().includes(q) || p.shape.toLowerCase().includes(q));
  }
  if (filters.sort) {
    switch (filters.sort) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'newest': result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
      case 'popular': result.sort((a, b) => b.reviewCount - a.reviewCount); break;
      case 'discount': result.sort((a, b) => b.discount - a.discount); break;
    }
  }
  return result;
};
