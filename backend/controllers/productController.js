const db = require("../config/db");
const { formatProduct, slugify } = require("../utils/formatters");

async function listProducts(req, res, next) {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      sort,
      featured,
      bestseller,
      newArrival,
      offers,
    } = req.query;

    const conditions = [];
    const params = [];

    if (category && category !== "all") {
      params.push(String(category).trim().toLowerCase());
      conditions.push(`LOWER(c.slug) = $${params.length}`);
    }

    if (search && String(search).trim()) {
      const pattern = `%${String(search).trim().toLowerCase()}%`;
      params.push(pattern);
      const idx = params.length;
      conditions.push(
        `(LOWER(p.name) LIKE $${idx} OR LOWER(p.description) LIKE $${idx} OR LOWER(COALESCE(p.material, '')) LIKE $${idx})`
      );
    }

    if (minPrice !== undefined && minPrice !== "" && !Number.isNaN(Number(minPrice))) {
      params.push(Number(minPrice));
      conditions.push(`p.price >= $${params.length}`);
    }

    if (maxPrice !== undefined && maxPrice !== "" && !Number.isNaN(Number(maxPrice))) {
      params.push(Number(maxPrice));
      conditions.push(`p.price <= $${params.length}`);
    }

    if (featured === "true") {
      conditions.push(`p.is_featured = ${db.getDriver() === "postgresql" ? "TRUE" : "1"}`);
    }
    if (bestseller === "true") {
      conditions.push(`p.is_bestseller = ${db.getDriver() === "postgresql" ? "TRUE" : "1"}`);
    }
    if (newArrival === "true") {
      conditions.push(`p.is_new_arrival = ${db.getDriver() === "postgresql" ? "TRUE" : "1"}`);
    }
    if (offers === "true") {
      conditions.push(`p.original_price IS NOT NULL AND p.original_price > p.price`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    let orderClause = "ORDER BY p.is_featured DESC, p.id ASC";
    if (sort === "price_asc") orderClause = "ORDER BY p.price ASC";
    else if (sort === "price_desc") orderClause = "ORDER BY p.price DESC";
    else if (sort === "rating") orderClause = "ORDER BY p.rating DESC, p.review_count DESC";
    else if (sort === "newest") orderClause = "ORDER BY p.id DESC";

    const sql = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      ${whereClause}
      ${orderClause}
    `;

    const result = await db.query(sql, params);
    const products = result.rows.map(formatProduct);

    return res.json({ products, total: products.length });
  } catch (err) {
    return next(err);
  }
}

async function getProduct(req, res, next) {
  try {
    const param = String(req.params.idOrSlug || "").trim();
    const isNumeric = /^\d+$/.test(param);

    const sql = `
      SELECT p.*, c.name AS category_name, c.slug AS category_slug
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE ${isNumeric ? "p.id = $1" : "p.slug = $1"}
    `;
    const result = await db.query(sql, [isNumeric ? Number(param) : param]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    const product = formatProduct(result.rows[0]);

    const reviewsRes = await db.query(
      `SELECT id, author_name, rating, comment, created_at
       FROM product_reviews
       WHERE product_id = $1
       ORDER BY id DESC`,
      [product.id]
    );

    const relatedRes = await db.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.id != $1 AND (p.category_id = $2 OR p.is_featured = ${
         db.getDriver() === "postgresql" ? "TRUE" : "1"
       })
       ORDER BY CASE WHEN p.category_id = $2 THEN 0 ELSE 1 END, p.id ASC
       LIMIT 4`,
      [product.id, product.category_id]
    );

    return res.json({
      product,
      reviews: reviewsRes.rows.map((r) => ({
        id: Number(r.id),
        author_name: r.author_name,
        rating: Number(r.rating),
        comment: r.comment,
        created_at: r.created_at,
      })),
      related: relatedRes.rows.map(formatProduct),
    });
  } catch (err) {
    return next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const {
      category_id,
      name,
      description,
      price,
      original_price,
      material,
      purity,
      sizes,
      stock,
      image_url,
      gallery_images,
      is_featured,
      is_bestseller,
      is_new_arrival,
    } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: "Product name is required." });
    }
    if (!description || String(description).trim().length < 10) {
      return res.status(400).json({ error: "Product description must be at least 10 characters." });
    }
    if (price === undefined || Number(price) <= 0 || Number.isNaN(Number(price))) {
      return res.status(400).json({ error: "Price must be a valid positive number." });
    }
    if (!image_url || String(image_url).trim().length < 5) {
      return res.status(400).json({ error: "Product image URL is required." });
    }

    const baseSlug = slugify(name);
    const slugCheck = await db.query("SELECT id FROM products WHERE slug = $1", [baseSlug]);
    const finalSlug = slugCheck.rows.length > 0 ? `${baseSlug}-${Date.now()}` : baseSlug;

    const sizeList = Array.isArray(sizes)
      ? sizes
      : typeof sizes === "string" && sizes.trim()
      ? sizes.split(",").map((s) => s.trim()).filter(Boolean)
      : ["Standard"];

    const galleryList = Array.isArray(gallery_images) && gallery_images.length > 0
      ? gallery_images
      : [String(image_url).trim()];

    const inserted = await db.query(
      `INSERT INTO products (
        category_id, name, slug, description, price, original_price,
        material, purity, sizes, stock, rating, review_count,
        image_url, gallery_images, is_featured, is_bestseller, is_new_arrival
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 4.9, 0, $11, $12, $13, $14, $15)
      RETURNING *`,
      [
        category_id ? Number(category_id) : null,
        String(name).trim(),
        finalSlug,
        String(description).trim(),
        Number(price),
        original_price ? Number(original_price) : null,
        material ? String(material).trim() : "",
        purity ? String(purity).trim() : "",
        JSON.stringify(sizeList),
        stock !== undefined ? Math.max(0, Number(stock)) : 10,
        String(image_url).trim(),
        JSON.stringify(galleryList),
        Boolean(is_featured),
        Boolean(is_bestseller),
        Boolean(is_new_arrival),
      ]
    );

    return res.status(201).json({
      message: "Product created successfully.",
      product: formatProduct(inserted.rows[0]),
    });
  } catch (err) {
    return next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid product ID." });

    const existingRes = await db.query("SELECT * FROM products WHERE id = $1", [id]);
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ error: "Product not found." });
    }
    const existing = existingRes.rows[0];

    const body = req.body || {};
    const sizeList =
      body.sizes !== undefined
        ? Array.isArray(body.sizes)
          ? body.sizes
          : String(body.sizes)
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
        : null;

    const updated = await db.query(
      `UPDATE products
       SET category_id = $1,
           name = $2,
           description = $3,
           price = $4,
           original_price = $5,
           material = $6,
           purity = $7,
           sizes = $8,
           stock = $9,
           image_url = $10,
           gallery_images = $11,
           is_featured = $12,
           is_bestseller = $13,
           is_new_arrival = $14
       WHERE id = $15
       RETURNING *`,
      [
        body.category_id !== undefined ? (body.category_id ? Number(body.category_id) : null) : existing.category_id,
        body.name !== undefined ? String(body.name).trim() : existing.name,
        body.description !== undefined ? String(body.description).trim() : existing.description,
        body.price !== undefined ? Number(body.price) : existing.price,
        body.original_price !== undefined
          ? body.original_price
            ? Number(body.original_price)
            : null
          : existing.original_price,
        body.material !== undefined ? String(body.material).trim() : existing.material,
        body.purity !== undefined ? String(body.purity).trim() : existing.purity,
        sizeList ? JSON.stringify(sizeList) : existing.sizes,
        body.stock !== undefined ? Math.max(0, Number(body.stock)) : existing.stock,
        body.image_url !== undefined ? String(body.image_url).trim() : existing.image_url,
        body.gallery_images !== undefined
          ? JSON.stringify(body.gallery_images)
          : existing.gallery_images,
        body.is_featured !== undefined ? Boolean(body.is_featured) : Boolean(existing.is_featured),
        body.is_bestseller !== undefined ? Boolean(body.is_bestseller) : Boolean(existing.is_bestseller),
        body.is_new_arrival !== undefined ? Boolean(body.is_new_arrival) : Boolean(existing.is_new_arrival),
        id,
      ]
    );

    return res.json({
      message: "Product updated successfully.",
      product: formatProduct(updated.rows[0]),
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid product ID." });

    const result = await db.query("DELETE FROM products WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    return res.json({ message: "Product deleted successfully." });
  } catch (err) {
    return next(err);
  }
}

async function addReview(req, res, next) {
  try {
    const productId = Number(req.params.id);
    const { rating, comment } = req.body || {};

    if (!productId) return res.status(400).json({ error: "Invalid product ID." });
    const numericRating = Number(rating);
    if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5." });
    }
    if (!comment || String(comment).trim().length < 5) {
      return res.status(400).json({ error: "Please write at least 5 characters for your review." });
    }

    const productRes = await db.query("SELECT id FROM products WHERE id = $1", [productId]);
    if (productRes.rows.length === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    const inserted = await db.query(
      `INSERT INTO product_reviews (product_id, user_id, author_name, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, author_name, rating, comment, created_at`,
      [productId, req.user.id, req.user.name, numericRating, String(comment).trim()]
    );

    const stats = await db.query(
      "SELECT AVG(rating) AS avg_rating, COUNT(*) AS total FROM product_reviews WHERE product_id = $1",
      [productId]
    );
    const avg = Number(Number(stats.rows[0].avg_rating || 4.8).toFixed(2));
    const count = Number(stats.rows[0].total || 0);

    await db.query("UPDATE products SET rating = $1, review_count = $2 WHERE id = $3", [
      avg,
      count,
      productId,
    ]);

    return res.status(201).json({
      message: "Thank you for sharing your review.",
      review: inserted.rows[0],
      rating: avg,
      review_count: count,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
};
