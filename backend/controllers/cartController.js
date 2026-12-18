const db = require("../config/db");

async function fetchUserCart(userId) {
  const result = await db.query(
    `SELECT ci.id, ci.product_id, ci.quantity, ci.selected_size,
            p.name, p.slug, p.price, p.original_price, p.image_url, p.stock, p.material
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = $1
     ORDER BY ci.id ASC`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    product_id: Number(row.product_id),
    quantity: Number(row.quantity),
    selected_size: row.selected_size,
    name: row.name,
    slug: row.slug,
    price: Number(row.price),
    original_price: row.original_price ? Number(row.original_price) : null,
    image_url: row.image_url,
    stock: Number(row.stock),
    material: row.material || "",
  }));
}

async function getCart(req, res, next) {
  try {
    const items = await fetchUserCart(req.user.id);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

async function addToCart(req, res, next) {
  try {
    const { product_id, quantity = 1, selected_size = "Standard" } = req.body || {};
    const productId = Number(product_id);
    const qty = Math.max(1, Number(quantity) || 1);
    const size = String(selected_size || "Standard").trim();

    if (!productId) {
      return res.status(400).json({ error: "Valid product_id is required." });
    }

    const productRes = await db.query("SELECT id, stock FROM products WHERE id = $1", [productId]);
    if (productRes.rows.length === 0) {
      return res.status(404).json({ error: "Product not found." });
    }
    const availableStock = Number(productRes.rows[0].stock);
    if (availableStock <= 0) {
      return res.status(400).json({ error: "This piece is currently out of stock." });
    }

    const existing = await db.query(
      "SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2 AND selected_size = $3",
      [req.user.id, productId, size]
    );

    if (existing.rows.length > 0) {
      const nextQty = Math.min(availableStock, Number(existing.rows[0].quantity) + qty);
      await db.query("UPDATE cart_items SET quantity = $1 WHERE id = $2", [
        nextQty,
        existing.rows[0].id,
      ]);
    } else {
      await db.query(
        "INSERT INTO cart_items (user_id, product_id, quantity, selected_size) VALUES ($1, $2, $3, $4)",
        [req.user.id, productId, Math.min(availableStock, qty), size]
      );
    }

    const items = await fetchUserCart(req.user.id);
    return res.status(201).json({ message: "Added to shopping bag.", items });
  } catch (err) {
    return next(err);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const itemId = Number(req.params.id);
    const qty = Number(req.body?.quantity);
    if (!itemId || Number.isNaN(qty)) {
      return res.status(400).json({ error: "Valid item ID and quantity required." });
    }

    if (qty <= 0) {
      await db.query("DELETE FROM cart_items WHERE id = $1 AND user_id = $2", [
        itemId,
        req.user.id,
      ]);
    } else {
      const itemRes = await db.query(
        `SELECT ci.id, p.stock
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         WHERE ci.id = $1 AND ci.user_id = $2`,
        [itemId, req.user.id]
      );
      if (itemRes.rows.length === 0) {
        return res.status(404).json({ error: "Cart item not found." });
      }
      const cappedQty = Math.min(Number(itemRes.rows[0].stock || 99), Math.max(1, qty));
      await db.query("UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3", [
        cappedQty,
        itemId,
        req.user.id,
      ]);
    }

    const items = await fetchUserCart(req.user.id);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

async function removeCartItem(req, res, next) {
  try {
    const itemId = Number(req.params.id);
    if (!itemId) return res.status(400).json({ error: "Invalid cart item ID." });

    await db.query("DELETE FROM cart_items WHERE id = $1 AND user_id = $2", [
      itemId,
      req.user.id,
    ]);
    const items = await fetchUserCart(req.user.id);
    return res.json({ message: "Item removed.", items });
  } catch (err) {
    return next(err);
  }
}

async function clearCart(req, res, next) {
  try {
    await db.query("DELETE FROM cart_items WHERE user_id = $1", [req.user.id]);
    return res.json({ message: "Shopping bag cleared.", items: [] });
  } catch (err) {
    return next(err);
  }
}

async function mergeCart(req, res, next) {
  try {
    const guestItems = Array.isArray(req.body?.items) ? req.body.items : [];
    for (const item of guestItems) {
      const productId = Number(item.product_id);
      const qty = Math.max(1, Number(item.quantity) || 1);
      const size = String(item.selected_size || "Standard").trim();
      if (!productId) continue;

      const productRes = await db.query("SELECT id, stock FROM products WHERE id = $1", [productId]);
      if (productRes.rows.length === 0 || Number(productRes.rows[0].stock) <= 0) continue;

      const stock = Number(productRes.rows[0].stock);
      const existing = await db.query(
        "SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2 AND selected_size = $3",
        [req.user.id, productId, size]
      );
      if (existing.rows.length > 0) {
        const nextQty = Math.min(stock, Number(existing.rows[0].quantity) + qty);
        await db.query("UPDATE cart_items SET quantity = $1 WHERE id = $2", [
          nextQty,
          existing.rows[0].id,
        ]);
      } else {
        await db.query(
          "INSERT INTO cart_items (user_id, product_id, quantity, selected_size) VALUES ($1, $2, $3, $4)",
          [req.user.id, productId, Math.min(stock, qty), size]
        );
      }
    }

    const items = await fetchUserCart(req.user.id);
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  mergeCart,
};
