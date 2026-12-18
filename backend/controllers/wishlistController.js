const db = require("../config/db");
const { formatProduct } = require("../utils/formatters");

async function fetchWishlist(userId) {
  const result = await db.query(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug, w.created_at AS saved_at
     FROM wishlist_items w
     JOIN products p ON p.id = w.product_id
     LEFT JOIN categories c ON c.id = p.category_id
     WHERE w.user_id = $1
     ORDER BY w.id DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    ...formatProduct(row),
    saved_at: row.saved_at,
  }));
}

async function getWishlist(req, res, next) {
  try {
    const items = await fetchWishlist(req.user.id);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

async function toggleWishlist(req, res, next) {
  try {
    const productId = Number(req.body?.product_id);
    if (!productId) {
      return res.status(400).json({ error: "Valid product_id is required." });
    }

    const productRes = await db.query("SELECT id FROM products WHERE id = $1", [productId]);
    if (productRes.rows.length === 0) {
      return res.status(404).json({ error: "Product not found." });
    }

    const existing = await db.query(
      "SELECT id FROM wishlist_items WHERE user_id = $1 AND product_id = $2",
      [req.user.id, productId]
    );

    let saved = false;
    if (existing.rows.length > 0) {
      await db.query("DELETE FROM wishlist_items WHERE id = $1", [existing.rows[0].id]);
      saved = false;
    } else {
      await db.query("INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2)", [
        req.user.id,
        productId,
      ]);
      saved = true;
    }

    const items = await fetchWishlist(req.user.id);
    return res.json({
      saved,
      message: saved ? "Saved to wishlist." : "Removed from wishlist.",
      items,
    });
  } catch (err) {
    return next(err);
  }
}

async function removeFromWishlist(req, res, next) {
  try {
    const productId = Number(req.params.productId);
    if (!productId) return res.status(400).json({ error: "Invalid product ID." });

    await db.query("DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2", [
      req.user.id,
      productId,
    ]);

    const items = await fetchWishlist(req.user.id);
    return res.json({ message: "Removed from wishlist.", items });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
};
