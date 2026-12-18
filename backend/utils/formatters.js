function safeJsonParse(value, fallback) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "string") return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatProduct(row) {
  if (!row) return null;
  const price = Number(row.price);
  const originalPrice = row.original_price ? Number(row.original_price) : null;
  const discountPercent =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  return {
    id: Number(row.id),
    category_id: row.category_id ? Number(row.category_id) : null,
    category_name: row.category_name || null,
    category_slug: row.category_slug || null,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price,
    original_price: originalPrice,
    discount_percent: discountPercent,
    material: row.material || "",
    purity: row.purity || "",
    sizes: safeJsonParse(row.sizes, ["Standard"]),
    stock: Number(row.stock ?? 0),
    rating: Number(row.rating ?? 4.8),
    review_count: Number(row.review_count ?? 0),
    image_url: row.image_url,
    gallery_images: safeJsonParse(row.gallery_images, [row.image_url]),
    is_featured: Boolean(row.is_featured),
    is_bestseller: Boolean(row.is_bestseller),
    is_new_arrival: Boolean(row.is_new_arrival),
    created_at: row.created_at,
  };
}

function sanitizeUser(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone || "",
    address: row.address || "",
    city: row.city || "",
    state: row.state || "",
    pincode: row.pincode || "",
    role: row.role || "customer",
    created_at: row.created_at,
  };
}

module.exports = {
  slugify,
  formatProduct,
  sanitizeUser,
};
