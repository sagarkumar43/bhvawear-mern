/* Starter data — the original SutraWeave catalogue. Used by: npm run seed */
/** Fabric categories */
export const CATEGORIES = [
  { slug: 'cotton',    name: 'Cotton',    icon: 'bi-flower1',      image: 'images/categories/cotton.jpg',
    description: 'Breathable, skin-friendly natural fabrics for shirting, apparel and home textiles.' },
  { slug: 'polyester', name: 'Polyester', icon: 'bi-droplet-half', image: 'images/categories/polyester.jpg',
    description: 'Durable, wrinkle-resistant synthetics for uniforms, fashion and linings.' },
  { slug: 'linen',     name: 'Linen',     icon: 'bi-wind',         image: 'images/categories/linen.jpg',
    description: 'Cool, textured flax fabrics with a natural slub for premium summer wear.' },
  { slug: 'silk',      name: 'Silk',      icon: 'bi-stars',        image: 'images/categories/silk.jpg',
    description: 'Lustrous mulberry and art silks for sarees, bridal and luxury garments.' },
  { slug: 'denim',     name: 'Denim',     icon: 'bi-bag',          image: 'images/categories/denim.jpg',
    description: 'Rigid and stretch indigo denims for jeans, jackets and workwear.' },
  { slug: 'rayon',     name: 'Rayon',     icon: 'bi-water',        image: 'images/categories/rayon.jpg',
    description: 'Soft, fluid viscose fabrics with beautiful drape for kurtis and dresses.' },
  { slug: 'printed',   name: 'Printed',   icon: 'bi-palette',      image: 'images/categories/printed.jpg',
    description: 'Digital, screen and block-printed fabrics in florals and geometrics.' },
  { slug: 'velvet',    name: 'Velvet',    icon: 'bi-gem',          image: 'images/categories/velvet.jpg',
    description: 'Rich pile fabrics for festive wear, upholstery and winter collections.' },
  { slug: 'georgette', name: 'Georgette', icon: 'bi-feather',      image: 'images/categories/georgette.jpg',
    description: 'Lightweight, crinkled sheer fabrics ideal for sarees, dupattas and gowns.' },
  { slug: 'knitted',   name: 'Knitted',   icon: 'bi-grid-3x3',     image: 'images/categories/knitted.jpg',
    description: 'Stretchy single jersey and interlock knits for T-shirts and activewear.' }
];

/** Curated collections */
export const COLLECTIONS = [
  { slug: 'premium', name: 'Premium Collection', tagline: 'Luxury silks, brocades & velvets',
    image: 'images/collections/premium.jpg',
    description: 'Our finest weaves — hand-selected silks, jacquard brocades and plush velvets for bridal, couture and luxury interiors.' },
  { slug: 'trending', name: 'Trending Now', tagline: 'What buyers are ordering this season',
    image: 'images/collections/trending.jpg',
    description: 'Fast-moving prints and fluid rayons that fashion brands and boutiques are re-ordering every week.' },
  { slug: 'new', name: 'New Arrivals', tagline: 'Fresh off the loom',
    image: 'images/collections/new-arrivals.jpg',
    description: 'Newly developed qualities, colourways and finishes added to our catalogue this quarter.' },
  { slug: 'featured', name: 'Featured Essentials', tagline: 'Core qualities, always in stock',
    image: 'images/collections/featured.jpg',
    description: 'Dependable everyday fabrics with ready stock, consistent shade cards and quick dispatch.' }
];

/**
 * Products. Each product has 4 gallery images: images/products/{id}-1..4.jpg
 * popularity: higher = more popular. added: ISO date for "newest" sorting.
 */
export const PRODUCTS = [
  {
    id: 'cot-001', name: 'Premium Combed Cotton Poplin', category: 'cotton',
    collections: ['featured', 'trending'], popularity: 98, added: '2026-03-12',
    shortDesc: 'Crisp, smooth 100% combed cotton poplin for formal shirting.',
    description: 'A tightly woven poplin made from long-staple combed cotton yarns. It has a clean, crisp hand-feel, a subtle sheen and excellent stitch performance, making it a favourite of shirt manufacturers and uniform makers. Pre-shrunk and mercerised for colour depth and dimensional stability.',
    composition: '100% Combed Cotton', gsm: 120, width: '58" (147 cm)', weave: 'Plain (Poplin)',
    finish: 'Mercerised, Bio-wash, Pre-shrunk', moq: '500 metres per colour',
    colours: [{ name: 'Optic White', hex: '#f4f1ea' }, { name: 'Sky Blue', hex: '#a9c7e6' }, { name: 'Blush Pink', hex: '#e8b4b8' }],
    patterns: ['Solid', 'Fine Stripe', 'Mini Check'],
    applications: ['Formal shirts', 'School & corporate uniforms', 'Kurtas', 'Linings'],
    specs: { 'Count': '60s × 60s', 'Construction': '132 × 72', 'Shrinkage': '< 2%', 'Colour Fastness': 'Grade 4 (ISO 105)' }
  },
  {
    id: 'cot-002', name: 'Organic Cotton Cambric', category: 'cotton',
    collections: ['new'], popularity: 81, added: '2026-09-02',
    shortDesc: 'GOTS-certified organic cambric with a soft, natural handle.',
    description: 'Light and breathable cambric woven from certified organic cotton. Its soft, matte surface takes dyes and prints beautifully, making it ideal for sustainable apparel lines, baby wear and summer dresses.',
    composition: '100% Organic Cotton (GOTS)', gsm: 105, width: '44" (112 cm)', weave: 'Plain (Cambric)',
    finish: 'Enzyme wash, Soft finish', moq: '300 metres per colour',
    colours: [{ name: 'Natural Sand', hex: '#d9c7a7' }, { name: 'Sage Green', hex: '#7d9a78' }, { name: 'Slate Navy', hex: '#3e4a61' }],
    patterns: ['Solid', 'Dobby Dot'],
    applications: ['Kurtis & tops', 'Baby & kids wear', 'Summer dresses', 'Eco-friendly brands'],
    specs: { 'Count': '40s × 40s', 'Construction': '92 × 88', 'Shrinkage': '< 3%', 'Certification': 'GOTS, OEKO-TEX 100' }
  },
  {
    id: 'pol-001', name: 'Polyester Satin Crepe', category: 'polyester',
    collections: ['trending', 'premium'], popularity: 90, added: '2026-06-18',
    shortDesc: 'Fluid satin-backed crepe with a rich sheen and graceful fall.',
    description: 'A two-faced fabric with a glossy satin face and a textured crepe back. It drapes beautifully, resists creasing and holds vivid dye shades — perfect for occasion wear, blouses and evening gowns.',
    composition: '100% Polyester', gsm: 140, width: '58" (147 cm)', weave: 'Satin / Crepe',
    finish: 'Peach finish, Anti-static', moq: '400 metres per colour',
    colours: [{ name: 'Wine', hex: '#7b1e3a' }, { name: 'Midnight Blue', hex: '#1f3a5f' }, { name: 'Antique Gold', hex: '#c9a227' }],
    patterns: ['Solid', 'Jacquard Self-design'],
    applications: ['Evening gowns', 'Blouses', 'Sarees', 'Scarves', 'Linings'],
    specs: { 'Yarn': '75D × 100D', 'Stretch': 'None', 'Shrinkage': '< 1%', 'Colour Fastness': 'Grade 4–5' }
  },
  {
    id: 'pol-002', name: 'Micro Polyester Twill', category: 'polyester',
    collections: ['featured'], popularity: 76, added: '2025-11-10',
    shortDesc: 'Hard-wearing twill for uniforms, trousers and workwear.',
    description: 'A dense microfibre twill engineered for durability. It resists abrasion, pilling and fading through repeated industrial washes, which makes it a reliable choice for uniforms, trousers and corporate workwear.',
    composition: '100% Micro Polyester', gsm: 210, width: '60" (152 cm)', weave: '2/1 Twill',
    finish: 'Teflon stain-release, Wrinkle-free', moq: '1,000 metres per colour',
    colours: [{ name: 'Charcoal', hex: '#2f3e46' }, { name: 'Olive', hex: '#6b705c' }, { name: 'Khaki', hex: '#a5a58d' }],
    patterns: ['Solid'],
    applications: ['Uniforms', 'Trousers', 'Workwear', 'Bags'],
    specs: { 'Yarn': '150D × 150D', 'Tear Strength': 'High', 'Shrinkage': '< 1%', 'Pilling': 'Grade 4' }
  },
  {
    id: 'lin-001', name: 'Pure European Flax Linen', category: 'linen',
    collections: ['premium', 'featured'], popularity: 93, added: '2026-02-20',
    shortDesc: 'Premium 100% flax linen with natural slub texture.',
    description: 'Woven from long European flax fibres, this pure linen has the characteristic slub texture, cool touch and moisture-wicking comfort that premium summer collections demand. Softens beautifully with every wash.',
    composition: '100% Linen (Flax)', gsm: 160, width: '57" (145 cm)', weave: 'Plain',
    finish: 'Stone-wash, Soft finish', moq: '300 metres per colour',
    colours: [{ name: 'Natural Flax', hex: '#cdbb9a' }, { name: 'Ivory', hex: '#e9e4d8' }, { name: 'Moss', hex: '#8a9a7b' }],
    patterns: ['Solid', 'Herringbone', 'Chambray'],
    applications: ['Premium shirts', 'Summer suits', 'Dresses', 'Table linen'],
    specs: { 'Count': '25 Lea', 'Construction': '52 × 52', 'Shrinkage': '< 4%', 'Origin of Fibre': 'Belgium / France' }
  },
  {
    id: 'lin-002', name: 'Linen-Cotton Slub Blend', category: 'linen',
    collections: ['new', 'trending'], popularity: 84, added: '2026-08-14',
    shortDesc: 'Affordable linen look with the softness of cotton.',
    description: 'A 55/45 linen-cotton blend that delivers the textured look of linen at a more accessible price point. Softer than pure linen and less prone to creasing — ideal for casual shirts and resort wear.',
    composition: '55% Linen, 45% Cotton', gsm: 145, width: '56" (142 cm)', weave: 'Plain (Slub)',
    finish: 'Silicone soft, Pre-shrunk', moq: '500 metres per colour',
    colours: [{ name: 'Powder Blue', hex: '#9fb4c7' }, { name: 'Oat', hex: '#d8c3a5' }, { name: 'Forest', hex: '#5e6c5b' }],
    patterns: ['Solid', 'Yarn-dyed Stripe'],
    applications: ['Casual shirts', 'Resort wear', 'Kurtas', 'Cushion covers'],
    specs: { 'Count': '30s × 30s', 'Construction': '68 × 64', 'Shrinkage': '< 3%', 'Colour Fastness': 'Grade 4' }
  },
  {
    id: 'slk-001', name: 'Mulberry Silk Charmeuse', category: 'silk',
    collections: ['premium'], popularity: 88, added: '2026-01-25',
    shortDesc: 'Pure 19 momme mulberry silk with a liquid lustre.',
    description: 'Luxurious pure mulberry silk charmeuse with a high-lustre face and a matte back. Its liquid drape and cool, smooth touch make it the fabric of choice for bridal wear, lingerie and high-end fashion.',
    composition: '100% Mulberry Silk', gsm: 80, width: '44" (112 cm)', weave: 'Satin (Charmeuse)',
    finish: 'Degummed, Sand-wash optional', moq: '100 metres per colour',
    colours: [{ name: 'Champagne Gold', hex: '#b8860b' }, { name: 'Rose Wine', hex: '#8e2c48' }, { name: 'Royal Teal', hex: '#2a4d69' }],
    patterns: ['Solid', 'Digital Print on request'],
    applications: ['Bridal wear', 'Sarees', 'Luxury nightwear', 'Scarves'],
    specs: { 'Momme': '19 mm', 'Grade': '6A', 'Shrinkage': '< 5% (dry clean)', 'Care': 'Dry clean recommended' }
  },
  {
    id: 'slk-002', name: 'Banarasi Art Silk Brocade', category: 'silk',
    collections: ['premium', 'featured'], popularity: 95, added: '2025-12-05',
    shortDesc: 'Rich jacquard brocade with metallic zari motifs.',
    description: 'Inspired by traditional Banarasi weaving, this art silk brocade features intricate zari motifs woven on modern jacquard looms. A statement fabric for festive lehengas, sherwanis, jackets and décor.',
    composition: 'Art Silk (Viscose) with Metallic Zari', gsm: 190, width: '44" (112 cm)', weave: 'Jacquard Brocade',
    finish: 'Calendered', moq: '200 metres per design',
    colours: [{ name: 'Maroon & Gold', hex: '#7a0f1c' }, { name: 'Peacock & Gold', hex: '#0f3d3e' }, { name: 'Royal Purple & Gold', hex: '#3b1e54' }],
    patterns: ['Paisley Buta', 'Floral Jaal', 'Temple Border'],
    applications: ['Lehengas', 'Sherwanis & jackets', 'Blouses', 'Cushions & drapes'],
    specs: { 'Zari': 'Tested metallic (tarnish-resistant)', 'Repeat': '6" motif', 'Shrinkage': '< 3%', 'Care': 'Dry clean only' }
  },
  {
    id: 'dnm-001', name: 'Rigid Indigo Selvedge Denim', category: 'denim',
    collections: ['featured', 'premium'], popularity: 91, added: '2026-04-08',
    shortDesc: '13.5 oz rope-dyed indigo selvedge denim.',
    description: 'Authentic rope-dyed indigo denim woven on shuttle looms with a clean selvedge edge. It fades beautifully over time, giving each garment a unique character — loved by premium denim brands.',
    composition: '100% Cotton', gsm: 455, width: '32" (81 cm) selvedge', weave: '3/1 Right-hand Twill',
    finish: 'Sanforised, Raw', moq: '1,000 metres',
    colours: [{ name: 'Deep Indigo', hex: '#1e2f5c' }, { name: 'Mid Indigo', hex: '#2b3f73' }, { name: 'Indigo Black', hex: '#16213e' }],
    patterns: ['Twill', 'Broken Twill'],
    applications: ['Premium jeans', 'Jackets', 'Workwear', 'Bags & accessories'],
    specs: { 'Weight': '13.5 oz/yd²', 'Dyeing': 'Rope indigo', 'Shrinkage': '< 2% (sanforised)', 'Selvedge ID': 'Red line' }
  },
  {
    id: 'dnm-002', name: 'Stretch Comfort Denim', category: 'denim',
    collections: ['trending'], popularity: 87, added: '2026-07-01',
    shortDesc: 'Soft stretch denim with excellent recovery for skinny fits.',
    description: 'A cotton-poly-elastane denim engineered for comfort and shape retention. Great stretch and recovery make it ideal for women\'s skinny and slim-fit jeans, jeggings and kids wear.',
    composition: '72% Cotton, 26% Polyester, 2% Elastane', gsm: 330, width: '58" (147 cm)', weave: '3/1 Twill',
    finish: 'Mercerised, Soft wash', moq: '1,000 metres',
    colours: [{ name: 'Light Wash', hex: '#3d5a8a' }, { name: 'Sky Wash', hex: '#5b78a8' }, { name: 'Jet Black', hex: '#2a2a2a' }],
    patterns: ['Twill'],
    applications: ['Skinny jeans', 'Jeggings', 'Kids wear', 'Shirts'],
    specs: { 'Weight': '9.5 oz/yd²', 'Stretch': '40–45%', 'Recovery': '> 92%', 'Shrinkage': '< 3%' }
  },
  {
    id: 'ryn-001', name: 'Rayon Challis', category: 'rayon',
    collections: ['trending', 'new'], popularity: 89, added: '2026-08-30',
    shortDesc: 'Soft, fluid viscose challis — a kurti maker\'s favourite.',
    description: 'A lightweight rayon challis with a soft, buttery handle and fluid drape. It is breathable, absorbs dyes brilliantly and is one of the most in-demand bases for ethnic and western womenswear.',
    composition: '100% Viscose Rayon', gsm: 110, width: '56" (142 cm)', weave: 'Plain',
    finish: 'Soft finish, Anti-shrink', moq: '500 metres per colour',
    colours: [{ name: 'Terracotta', hex: '#e07a5f' }, { name: 'Mint', hex: '#81b29a' }, { name: 'Butter', hex: '#f2cc8f' }],
    patterns: ['Solid', 'Print-ready (PFD)'],
    applications: ['Kurtis', 'Palazzos', 'Maxi dresses', 'Tops'],
    specs: { 'Count': '30s × 30s', 'Construction': '68 × 68', 'Shrinkage': '< 4%', 'Colour Fastness': 'Grade 3–4' }
  },
  {
    id: 'ryn-002', name: 'Viscose Rayon Slub', category: 'rayon',
    collections: ['featured'], popularity: 72, added: '2026-05-16',
    shortDesc: 'Textured slub rayon with a relaxed, earthy look.',
    description: 'A rayon fabric with irregular slub yarns that give it a handloom-inspired texture. Comfortable and breathable, it is well suited to casual kurtas, co-ord sets and resort wear.',
    composition: '100% Viscose Rayon', gsm: 125, width: '56" (142 cm)', weave: 'Plain (Slub)',
    finish: 'Enzyme wash', moq: '500 metres per colour',
    colours: [{ name: 'Dusty Rose', hex: '#c97b84' }, { name: 'Cornflower', hex: '#6d9dc5' }, { name: 'Sand', hex: '#e8dab2' }],
    patterns: ['Solid', 'Yarn-dyed Check'],
    applications: ['Kurtas', 'Co-ord sets', 'Shirts', 'Resort wear'],
    specs: { 'Count': '30s slub', 'Construction': '60 × 60', 'Shrinkage': '< 4%', 'Colour Fastness': 'Grade 4' }
  },
  {
    id: 'prt-001', name: 'Floral Digital Print Cotton', category: 'printed',
    collections: ['trending', 'new'], popularity: 97, added: '2026-09-20',
    shortDesc: 'High-definition floral digital prints on soft cotton cambric.',
    description: 'Vibrant, high-resolution digital floral prints on a soft 60s cotton cambric base. Choose from our seasonal design library or send your own artwork for custom print runs with sharp detail and unlimited colours.',
    composition: '100% Cotton', gsm: 110, width: '44" (112 cm)', weave: 'Plain (Cambric)',
    finish: 'Reactive digital print, Soft finish', moq: '200 metres per design',
    colours: [{ name: 'Ivory Ground', hex: '#f7f3e9' }, { name: 'Navy Ground', hex: '#1d3557' }, { name: 'Blush Ground', hex: '#fde2e4' }],
    patterns: ['Floral', 'Ditsy', 'Tropical', 'Custom artwork'],
    applications: ['Dresses', 'Kurtis', 'Kids wear', 'Bedding & cushions'],
    specs: { 'Print Type': 'Reactive digital', 'Resolution': '600 dpi', 'Shrinkage': '< 3%', 'Wash Fastness': 'Grade 4' }
  },
  {
    id: 'prt-002', name: 'Geometric Block Print Cambric', category: 'printed',
    collections: ['featured'], popularity: 79, added: '2026-03-28',
    shortDesc: 'Hand-block inspired geometric prints with an artisanal feel.',
    description: 'Geometric motifs inspired by traditional Rajasthani hand-block printing, reproduced with rotary screen precision on cotton cambric. Delivers an artisanal look at production scale and consistent shade across lots.',
    composition: '100% Cotton', gsm: 115, width: '44" (112 cm)', weave: 'Plain (Cambric)',
    finish: 'Pigment / Rotary screen print', moq: '500 metres per design',
    colours: [{ name: 'Sand & Rust', hex: '#f1e3c8' }, { name: 'Teal & Mustard', hex: '#264653' }, { name: 'Mustard & Indigo', hex: '#e9c46a' }],
    patterns: ['Diamond Geometric', 'Buti', 'Border Print'],
    applications: ['Kurtas', 'Shirts', 'Table linen', 'Quilts'],
    specs: { 'Print Type': 'Rotary screen', 'Repeat': '64 cm', 'Shrinkage': '< 3%', 'Rub Fastness': 'Grade 3–4' }
  },
  {
    id: 'vlv-001', name: 'Royal Micro Velvet', category: 'velvet',
    collections: ['premium', 'trending'], popularity: 92, added: '2026-10-01',
    shortDesc: 'Dense, plush micro velvet with a deep jewel-tone sheen.',
    description: 'A rich micro velvet with a short, dense pile and a soft lustre that shifts beautifully in the light. Perfect for festive and winter collections, bridal outfits and premium upholstery.',
    composition: '92% Polyester, 8% Spandex', gsm: 280, width: '58" (147 cm)', weave: 'Knitted Pile',
    finish: 'Brushed, Anti-crush', moq: '300 metres per colour',
    colours: [{ name: 'Burgundy', hex: '#5a0f2e' }, { name: 'Emerald', hex: '#0b3d2e' }, { name: 'Navy', hex: '#1b263b' }],
    patterns: ['Solid', 'Embossed'],
    applications: ['Festive wear', 'Blazers', 'Upholstery', 'Curtains'],
    specs: { 'Pile Height': '1.2 mm', 'Stretch': '2-way', 'Shrinkage': '< 2%', 'Care': 'Dry clean' }
  },
  {
    id: 'vlv-002', name: 'Stretch Crushed Velvet', category: 'velvet',
    collections: ['new'], popularity: 70, added: '2026-10-12',
    shortDesc: 'Textured crushed velvet with a glamorous shimmer.',
    description: 'A soft stretch velvet with a deliberately crushed pile that catches the light from every angle. Popular for party wear, dancewear and statement home décor pieces.',
    composition: '95% Polyester, 5% Spandex', gsm: 240, width: '58" (147 cm)', weave: 'Knitted Pile (Crushed)',
    finish: 'Crush-set', moq: '300 metres per colour',
    colours: [{ name: 'Royal Purple', hex: '#4a1d6b' }, { name: 'Crimson', hex: '#8a1c1c' }, { name: 'Bottle Green', hex: '#2d6a4f' }],
    patterns: ['Crushed', 'Solid'],
    applications: ['Party wear', 'Dancewear', 'Throws', 'Cushions'],
    specs: { 'Pile Height': '1.5 mm', 'Stretch': '4-way', 'Shrinkage': '< 2%', 'Care': 'Gentle wash' }
  },
  {
    id: 'grg-001', name: 'Pure Georgette', category: 'georgette',
    collections: ['premium', 'featured'], popularity: 86, added: '2026-02-11',
    shortDesc: 'Sheer, airy georgette with a fine crinkled surface.',
    description: 'A sheer, lightweight georgette woven with highly twisted crepe yarns that create its signature grainy texture. It flows gracefully and layers beautifully — the classic choice for sarees, dupattas and gowns.',
    composition: '100% Polyester Georgette', gsm: 65, width: '44" (112 cm)', weave: 'Plain (Crepe-twist)',
    finish: 'Soft finish', moq: '500 metres per colour',
    colours: [{ name: 'Rose Pink', hex: '#f4acb7' }, { name: 'Mauve', hex: '#9d8189' }, { name: 'Mist Green', hex: '#cce3de' }],
    patterns: ['Solid', 'Print-ready'],
    applications: ['Sarees', 'Dupattas', 'Gowns', 'Anarkalis'],
    specs: { 'Yarn': '60D high-twist', 'Transparency': 'Sheer', 'Shrinkage': '< 2%', 'Care': 'Dry clean / gentle wash' }
  },
  {
    id: 'grg-002', name: 'Embroidered Faux Georgette', category: 'georgette',
    collections: ['trending', 'new'], popularity: 83, added: '2026-09-05',
    shortDesc: 'Faux georgette with delicate thread embroidery all-over.',
    description: 'A fluid faux georgette base enriched with fine thread and sequin embroidery. Ready to cut-and-sew for festive kurtas, sarees and lehengas without additional embellishment work.',
    composition: '100% Polyester with Thread Embroidery', gsm: 95, width: '44" (112 cm)', weave: 'Plain (Crepe-twist)',
    finish: 'Schiffli / Multi-head embroidery', moq: '200 metres per design',
    colours: [{ name: 'Champagne', hex: '#e9d8a6' }, { name: 'Aqua', hex: '#94d2bd' }, { name: 'Marigold', hex: '#ee9b00' }],
    patterns: ['All-over Embroidery', 'Border Embroidery', 'Sequin Buti'],
    applications: ['Festive kurtas', 'Sarees', 'Lehengas', 'Dupattas'],
    specs: { 'Embroidery': 'Viscose thread + sequins', 'Stitch Density': 'Medium', 'Shrinkage': '< 2%', 'Care': 'Dry clean' }
  },
  {
    id: 'knt-001', name: 'Cotton Single Jersey', category: 'knitted',
    collections: ['featured', 'trending'], popularity: 94, added: '2026-01-08',
    shortDesc: 'Combed cotton single jersey for premium T-shirts.',
    description: 'A smooth, bio-washed single jersey knitted from combed cotton yarns. It is soft, breathable and stable, with low torque — the go-to base for premium T-shirts, loungewear and printed merchandise.',
    composition: '100% Combed Cotton', gsm: 180, width: '72" open / 36" tubular', weave: 'Single Jersey Knit',
    finish: 'Bio-wash, Compacted', moq: '500 kg per colour',
    colours: [{ name: 'Grey Melange', hex: '#8d99ae' }, { name: 'Off White', hex: '#edf2f4' }, { name: 'Red', hex: '#ef233c' }],
    patterns: ['Solid', 'Melange', 'Yarn-dyed Stripe'],
    applications: ['T-shirts', 'Loungewear', 'Kids wear', 'Promotional merchandise'],
    specs: { 'Count': '30s combed', 'Spirality': '< 5%', 'Shrinkage': '< 5%', 'Pilling': 'Grade 4' }
  },
  {
    id: 'knt-002', name: 'Polyester Interlock Knit', category: 'knitted',
    collections: ['new'], popularity: 74, added: '2026-07-22',
    shortDesc: 'Moisture-wicking interlock for sportswear and activewear.',
    description: 'A double-knit interlock fabric with a smooth face on both sides. Moisture-wicking and quick-dry finishes make it ideal for sportswear, team jerseys and activewear, and it takes sublimation prints exceptionally well.',
    composition: '100% Polyester (Dri-fit)', gsm: 160, width: '68" (173 cm)', weave: 'Interlock Knit',
    finish: 'Moisture-wicking, Anti-microbial', moq: '500 kg per colour',
    colours: [{ name: 'Petrol', hex: '#264653' }, { name: 'Teal', hex: '#2a9d8f' }, { name: 'Coral', hex: '#e76f51' }],
    patterns: ['Solid', 'Sublimation-ready'],
    applications: ['Sportswear', 'Team jerseys', 'Activewear', 'Corporate T-shirts'],
    specs: { 'Yarn': '100D microfilament', 'Stretch': '2-way', 'Shrinkage': '< 2%', 'Wicking': 'AATCC 197 compliant' }
  }
];

export const HERO_SLIDES = [
  { eyebrow: 'Premium Collection 2026', title: 'Fabrics woven for *timeless* luxury', image: 'banner-1.jpg',
    text: 'Silks, brocades and velvets crafted for bridal, couture and premium interiors — with consistent quality from swatch to bulk.',
    primaryLabel: 'Explore Fabrics', primaryLink: '/products', secondaryLabel: 'Get a Quote', secondaryLink: '/enquiry' },
  { eyebrow: 'Natural Fibres', title: 'Breathable cotton & linen, *direct from the mill*', image: 'banner-2.jpg',
    text: 'Combed cotton poplins, organic cambrics and European flax linens — mill-direct pricing for brands, exporters and wholesalers.',
    primaryLabel: 'Explore Linen', primaryLink: '/products?category=linen', secondaryLabel: 'Get a Quote', secondaryLink: '/enquiry' },
  { eyebrow: '500+ Qualities · 18 Countries', title: 'From denim to digital prints, *one trusted source*', image: 'banner-3.jpg',
    text: 'Search our complete catalogue of woven and knitted fabrics with full specifications, MOQs and fast sampling.',
    showSearch: true }
];

export const TESTIMONIALS = [
  { rating: 5, name: 'Arjun Kapoor', role: 'Sourcing Head, Urban Thread Apparel',
    text: "The cotton poplin quality has been consistent across six bulk orders. Shade matching between lots is excellent — that's rare at this price point." },
  { rating: 5, name: 'Neha Sharma', role: 'Founder, Neha Sharma Couture',
    text: 'Their Banarasi brocades and velvets are a staple for our bridal line. Samples arrive quickly and the team understands what designers need.' },
  { rating: 5, name: 'Rahul Mehta', role: 'Director, Mehta Exports',
    text: 'We export to the EU and needed OEKO-TEX certified organic cotton. SutraWeave handled documentation, testing and shipping without a single delay.' },
  { rating: 4, name: 'Priya Iyer', role: 'Buyer, Kalaa Ethnic Stores',
    text: 'Rayon challis and printed cambrics move fast in our stores. Re-orders are dispatched within two days, which keeps our shelves full.' }
];

export const SETTINGS = {
  key: 'site',
  company: {
    name: 'BHVA textiles',
    tagline: 'Fabric Manufacturer & Wholesale Supplier',
    phone: '+91 261 400 1234',
    mobile: '+91 98000 12345',
    whatsapp: '919800012345',
    email: 'sales@sutraweave.example',
    exportEmail: 'export@sutraweave.example',
    address: 'Plot 42, Textile Market Road, Ring Road, Surat, Gujarat 395002, India',
    hours: 'Mon – Sat: 9:30 AM – 7:00 PM',
    closedNote: 'Sunday: Closed',
    gstin: '24ABCDE1234F1Z5',
    mapQuery: 'Ring Road, Surat, Gujarat 395002',
    footerAbout: 'Manufacturer, wholesaler and exporter of premium woven and knitted fabrics since 2004. Supplying 1,200+ garment brands, boutiques and exporters across India and 18 countries.'
  },
  social: [
    { icon: 'bi-facebook', label: 'Facebook', url: 'https://www.facebook.com/' },
    { icon: 'bi-instagram', label: 'Instagram', url: 'https://www.instagram.com/' },
    { icon: 'bi-linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/' },
    { icon: 'bi-youtube', label: 'YouTube', url: 'https://www.youtube.com/' },
    { icon: 'bi-whatsapp', label: 'WhatsApp', url: 'https://wa.me/919800012345' }
  ],
  stats: { years: 22, clients: 1200, qualities: 500, countries: 18 },
  clients: ['Urban Thread', 'Kalaa Ethnic', 'Mehta Exports', 'Indigo Lane', 'Rivaaz', 'Northstar Uniforms']
};
