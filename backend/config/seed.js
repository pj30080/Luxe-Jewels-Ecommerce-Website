const bcrypt = require("bcryptjs");
const db = require("./db");

const CATEGORIES = [
  {
    name: "Diamond Rings",
    slug: "diamond-rings",
    description: "IGI-certified solitaire and halo diamond rings crafted in 18K gold and platinum.",
    image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
  },
  {
    name: "Gold Necklaces",
    slug: "gold-necklaces",
    description: "BIS 22K hallmarked gold chains, chokers, and heirloom pendants.",
    image_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
  },
  {
    name: "Pearl Earrings",
    slug: "pearl-earrings",
    description: "Lustrous freshwater and South Sea pearl drops set in fine gold.",
    image_url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
  },
  {
    name: "Gold Bracelets",
    slug: "gold-bracelets",
    description: "Hand-finished bangles, tennis bracelets, and modern everyday cuffs.",
    image_url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
  },
  {
    name: "Wedding Jewellery",
    slug: "wedding-jewellery",
    description: "Bridal sets, mangalsutras, and timeless ceremonial treasures.",
    image_url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
  },
  {
    name: "Luxury Collections",
    slug: "luxury-collections",
    description: "Limited-edition high jewellery curated for milestone celebrations.",
    image_url: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
  },
];

const PRODUCTS = [
  {
    categorySlug: "diamond-rings",
    name: "Celeste Solitaire Diamond Ring",
    slug: "celeste-solitaire-diamond-ring",
    description:
      "A classic four-prong solitaire ring featuring a hand-selected VVS1 EF-grade brilliant diamond set in mirror-polished 18K rose gold.",
    price: 25000,
    original_price: 29500,
    material: "18K Rose Gold & Natural Diamond",
    purity: "18K BIS Hallmarked · IGI Certified",
    sizes: ["6", "7", "8", "9", "10"],
    stock: 14,
    rating: 4.9,
    review_count: 3,
    image_url: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
      "https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=800&q=80",
      "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800&q=80",
    ],
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
  },
  {
    categorySlug: "gold-necklaces",
    name: "Aurelia 22K Gold Necklace",
    slug: "aurelia-22k-gold-necklace",
    description:
      "Hand-crafted 22K yellow gold pendant necklace balancing fluid architectural lines with luminous everyday comfort.",
    price: 45000,
    original_price: 51000,
    material: "22K Solid Yellow Gold",
    purity: "22K 916 BIS Hallmarked",
    sizes: ["16 in", "18 in", "20 in"],
    stock: 9,
    rating: 4.9,
    review_count: 2,
    image_url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    ],
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
  },
  {
    categorySlug: "pearl-earrings",
    name: "Serein Freshwater Pearl Earrings",
    slug: "serein-freshwater-pearl-earrings",
    description:
      "Hand-matched AAA freshwater pearls suspended from delicate 18K champagne gold settings for effortless day-to-evening poise.",
    price: 5000,
    original_price: 6200,
    material: "18K Yellow Gold & AAA Freshwater Pearl",
    purity: "18K Hallmarked",
    sizes: ["One Size"],
    stock: 25,
    rating: 4.8,
    review_count: 2,
    image_url: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80",
    ],
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: true,
  },
  {
    categorySlug: "gold-bracelets",
    name: "Lumiere Modern Gold Bracelet",
    slug: "lumiere-modern-gold-bracelet",
    description:
      "Sculpted oval bangle bracelet in satin-brushed 18K gold with a concealed safety clasp designed for stacking or solo wear.",
    price: 15000,
    original_price: 17500,
    material: "18K Yellow Gold",
    purity: "18K 750 BIS Hallmarked",
    sizes: ["2.2", "2.4", "2.6"],
    stock: 16,
    rating: 4.8,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
    ],
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
  },
  {
    categorySlug: "diamond-rings",
    name: "Eternite Pavé Halo Ring",
    slug: "eternite-pave-halo-ring",
    description:
      "Radiant oval diamond framed by a delicate halo of micro-pavé diamonds along a slim 18K white gold band.",
    price: 68500,
    original_price: 78000,
    material: "18K White Gold & Pavé Diamonds",
    purity: "18K BIS · IGI Certified",
    sizes: ["6", "7", "8", "9"],
    stock: 7,
    rating: 4.95,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=800&q=80",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
    ],
    is_featured: false,
    is_bestseller: true,
    is_new_arrival: true,
  },
  {
    categorySlug: "wedding-jewellery",
    name: "Maharani Heritage Bridal Choker",
    slug: "maharani-heritage-bridal-choker",
    description:
      "Intricate Kundan and uncut Polki inspired 22K gold bridal choker crafted over 140 artisan hours for unforgettable wedding moments.",
    price: 135000,
    original_price: 155000,
    material: "22K Gold, Polki & Pearls",
    purity: "22K 916 BIS Hallmarked",
    sizes: ["Adjustable"],
    stock: 4,
    rating: 5.0,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    ],
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: false,
  },
  {
    categorySlug: "luxury-collections",
    name: "Riviera Diamond Tennis Bracelet",
    slug: "riviera-diamond-tennis-bracelet",
    description:
      "An unbroken ribbon of 3.2 carats of matched round brilliant diamonds articulated in 18K white gold.",
    price: 118000,
    original_price: 132000,
    material: "18K White Gold & 3.2ct Diamonds",
    purity: "18K BIS · IGI Certified",
    sizes: ["6.5 in", "7.0 in", "7.5 in"],
    stock: 5,
    rating: 4.9,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
    ],
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
  },
  {
    categorySlug: "pearl-earrings",
    name: "Noor South Sea Pearl Studs",
    slug: "noor-south-sea-pearl-studs",
    description:
      "Golden-champagne South Sea pearl studs accented with two fine-cut solitaire diamonds for luminous symmetry.",
    price: 18500,
    original_price: 21500,
    material: "18K Yellow Gold, Pearl & Diamond",
    purity: "18K Hallmarked",
    sizes: ["One Size"],
    stock: 18,
    rating: 4.85,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    ],
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: true,
  },
  {
    categorySlug: "gold-necklaces",
    name: "Veda Layered Temple Necklace",
    slug: "veda-layered-temple-necklace",
    description:
      "Sculptural 22K gold coin and filigree collar inspired by royal South Indian temple artistry.",
    price: 84000,
    original_price: 92000,
    material: "22K Antique Finish Gold",
    purity: "22K 916 BIS Hallmarked",
    sizes: ["18 in", "20 in"],
    stock: 6,
    rating: 4.9,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1601121141799-c7046470b565?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1601121141799-c7046470b565?w=800&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    ],
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: true,
  },
  {
    categorySlug: "gold-bracelets",
    name: "Aria Twisted Rope Kada",
    slug: "aria-twisted-rope-kada",
    description:
      "Hand-braided 22K yellow gold kada bracelet delivering rich texture and heirloom strength.",
    price: 38000,
    original_price: null,
    material: "22K Yellow Gold",
    purity: "22K 916 BIS Hallmarked",
    sizes: ["2.4", "2.6", "2.8"],
    stock: 11,
    rating: 4.75,
    review_count: 0,
    image_url: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80",
    ],
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
  },
  {
    categorySlug: "wedding-jewellery",
    name: "Zoya Diamond Mangalsutra",
    slug: "zoya-diamond-mangalsutra",
    description:
      "Contemporary 18K gold and black-bead mangalsutra featuring a clover-cut diamond centerpiece.",
    price: 42500,
    original_price: 48000,
    material: "18K Yellow Gold & Diamonds",
    purity: "18K BIS · IGI Certified",
    sizes: ["16 in", "18 in"],
    stock: 12,
    rating: 4.9,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=800&q=80",
    ],
    is_featured: false,
    is_bestseller: true,
    is_new_arrival: true,
  },
  {
    categorySlug: "luxury-collections",
    name: "Imperial Emerald & Diamond Drop Set",
    slug: "imperial-emerald-diamond-drop-set",
    description:
      "Zambian emerald drops framed by marquise diamonds in a bespoke 18K white gold high-jewellery suite.",
    price: 165000,
    original_price: 185000,
    material: "18K White Gold, Zambian Emerald & Diamonds",
    purity: "18K BIS · IGI Certified",
    sizes: ["One Size"],
    stock: 3,
    rating: 5.0,
    review_count: 1,
    image_url: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&q=80",
    gallery_images: [
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&q=80",
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
    ],
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
  },
];

const INITIAL_REVIEWS = [
  {
    productSlug: "celeste-solitaire-diamond-ring",
    author_name: "Ananya Sharma",
    rating: 5,
    comment: "The sparkle is unreal in natural daylight. Came with the IGI certificate and a velvet presentation box.",
  },
  {
    productSlug: "celeste-solitaire-diamond-ring",
    author_name: "Rohan Mehta",
    rating: 5,
    comment: "Ordered for our engagement. Sizing was exact and insured delivery arrived ahead of schedule.",
  },
  {
    productSlug: "aurelia-22k-gold-necklace",
    author_name: "Kavita Nair",
    rating: 5,
    comment: "Warm 22K finish and very comfortable clasp. Looks regal with both silk sarees and evening wear.",
  },
  {
    productSlug: "serein-freshwater-pearl-earrings",
    author_name: "Meera Kapoor",
    rating: 5,
    comment: "Delicate, lightweight, and timeless. My go-to pair for client dinners.",
  },
];

async function seedDatabase() {
  // 1. Seed Admin and Demo Customer if missing
  const existingAdmin = await db.query("SELECT id FROM users WHERE email = $1", [
    "admin@luxejewels.in",
  ]);
  if (existingAdmin.rows.length === 0) {
    const adminHash = await bcrypt.hash("Admin@1234", 10);
    await db.query(
      `INSERT INTO users (name, email, password_hash, phone, address, city, state, pincode, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        "Luxe Jewels Atelier Admin",
        "admin@luxejewels.in",
        adminHash,
        "+91 98200 11223",
        "42 Heritage Square, Zaveri Bazaar",
        "Mumbai",
        "Maharashtra",
        "400002",
        "admin",
      ]
    );
  }

  const existingCustomer = await db.query("SELECT id FROM users WHERE email = $1", [
    "priya@luxejewels.in",
  ]);
  if (existingCustomer.rows.length === 0) {
    const customerHash = await bcrypt.hash("Luxe@1234", 10);
    await db.query(
      `INSERT INTO users (name, email, password_hash, phone, address, city, state, pincode, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        "Priya Malhotra",
        "priya@luxejewels.in",
        customerHash,
        "+91 98111 45678",
        "18 Golf Links Road",
        "New Delhi",
        "Delhi",
        "110003",
        "customer",
      ]
    );
  }

  // 2. Seed Categories
  const categoryMap = {};
  for (const cat of CATEGORIES) {
    const existing = await db.query("SELECT id FROM categories WHERE slug = $1", [
      cat.slug,
    ]);
    if (existing.rows.length === 0) {
      const inserted = await db.query(
        `INSERT INTO categories (name, slug, description, image_url)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [cat.name, cat.slug, cat.description, cat.image_url]
      );
      categoryMap[cat.slug] = inserted.rows[0].id;
    } else {
      categoryMap[cat.slug] = existing.rows[0].id;
    }
  }

  // 3. Seed Products if table empty
  const productCountRes = await db.query("SELECT COUNT(*) AS count FROM products");
  const productCount = Number(productCountRes.rows[0].count || 0);

  if (productCount === 0) {
    const productSlugToId = {};
    for (const p of PRODUCTS) {
      const inserted = await db.query(
        `INSERT INTO products (
          category_id, name, slug, description, price, original_price,
          material, purity, sizes, stock, rating, review_count,
          image_url, gallery_images, is_featured, is_bestseller, is_new_arrival
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING id`,
        [
          categoryMap[p.categorySlug] || null,
          p.name,
          p.slug,
          p.description,
          p.price,
          p.original_price,
          p.material,
          p.purity,
          JSON.stringify(p.sizes),
          p.stock,
          p.rating,
          p.review_count,
          p.image_url,
          JSON.stringify(p.gallery_images),
          p.is_featured,
          p.is_bestseller,
          p.is_new_arrival,
        ]
      );
      productSlugToId[p.slug] = inserted.rows[0].id;
    }

    for (const rev of INITIAL_REVIEWS) {
      const productId = productSlugToId[rev.productSlug];
      if (productId) {
        await db.query(
          `INSERT INTO product_reviews (product_id, author_name, rating, comment)
           VALUES ($1, $2, $3, $4)`,
          [productId, rev.author_name, rev.rating, rev.comment]
        );
      }
    }
  }
}

module.exports = { seedDatabase };
