const db = require("../config/db");
const { sanitizeUser } = require("../utils/formatters");

const VALID_ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Crafted & Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
];

async function getDashboardStats(req, res, next) {
  try {
    const [productsRes, customersRes, ordersRes, revenueRes, messagesRes, recentOrdersRes] =
      await Promise.all([
        db.query("SELECT COUNT(*) AS count FROM products"),
        db.query("SELECT COUNT(*) AS count FROM users WHERE role = 'customer'"),
        db.query("SELECT COUNT(*) AS count FROM orders"),
        db.query(
          "SELECT COALESCE(SUM(total_amount), 0) AS revenue FROM orders WHERE order_status != 'Cancelled'"
        ),
        db.query("SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'New'"),
        db.query("SELECT * FROM orders ORDER BY id DESC LIMIT 5"),
      ]);

    return res.json({
      stats: {
        totalProducts: Number(productsRes.rows[0].count || 0),
        totalCustomers: Number(customersRes.rows[0].count || 0),
        totalOrders: Number(ordersRes.rows[0].count || 0),
        totalRevenue: Number(revenueRes.rows[0].revenue || 0),
        unreadMessages: Number(messagesRes.rows[0].count || 0),
      },
      recentOrders: recentOrdersRes.rows.map((o) => ({
        ...o,
        id: Number(o.id),
        total_amount: Number(o.total_amount),
      })),
    });
  } catch (err) {
    return next(err);
  }
}

async function listCustomers(req, res, next) {
  try {
    const result = await db.query(
      `SELECT u.*,
              COUNT(o.id) AS order_count,
              COALESCE(SUM(o.total_amount), 0) AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id AND o.order_status != 'Cancelled'
       GROUP BY u.id
       ORDER BY u.id DESC`
    );

    return res.json({
      customers: result.rows.map((row) => ({
        ...sanitizeUser(row),
        order_count: Number(row.order_count || 0),
        total_spent: Number(row.total_spent || 0),
      })),
    });
  } catch (err) {
    return next(err);
  }
}

async function listAllOrders(req, res, next) {
  try {
    const ordersRes = await db.query("SELECT * FROM orders ORDER BY id DESC");
    const orders = [];

    for (const row of ordersRes.rows) {
      const itemsRes = await db.query(
        "SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC",
        [row.id]
      );
      orders.push({
        ...row,
        id: Number(row.id),
        subtotal: Number(row.subtotal),
        discount_amount: Number(row.discount_amount),
        shipping_fee: Number(row.shipping_fee),
        total_amount: Number(row.total_amount),
        items: itemsRes.rows,
      });
    }

    return res.json({ orders, statuses: VALID_ORDER_STATUSES });
  } catch (err) {
    return next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const orderId = Number(req.params.id);
    const { order_status } = req.body || {};

    if (!orderId) return res.status(400).json({ error: "Invalid order ID." });
    if (!VALID_ORDER_STATUSES.includes(order_status)) {
      return res.status(400).json({
        error: `Invalid status. Allowed values: ${VALID_ORDER_STATUSES.join(", ")}`,
      });
    }

    const updated = await db.query(
      "UPDATE orders SET order_status = $1 WHERE id = $2 RETURNING *",
      [order_status, orderId]
    );
    if (updated.rows.length === 0) {
      return res.status(404).json({ error: "Order not found." });
    }

    return res.json({
      message: `Order status updated to ${order_status}.`,
      order: {
        ...updated.rows[0],
        id: Number(updated.rows[0].id),
        total_amount: Number(updated.rows[0].total_amount),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listContactMessages(req, res, next) {
  try {
    const result = await db.query("SELECT * FROM contact_messages ORDER BY id DESC");
    return res.json({
      messages: result.rows.map((m) => ({ ...m, id: Number(m.id) })),
    });
  } catch (err) {
    return next(err);
  }
}

async function updateContactMessageStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || "").trim();
    if (!id || !["New", "Replied", "Archived"].includes(status)) {
      return res.status(400).json({ error: "Valid message ID and status required." });
    }
    const updated = await db.query(
      "UPDATE contact_messages SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );
    if (updated.rows.length === 0) {
      return res.status(404).json({ error: "Message not found." });
    }
    return res.json({ message: "Inquiry status updated.", item: updated.rows[0] });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboardStats,
  listCustomers,
  listAllOrders,
  updateOrderStatus,
  listContactMessages,
  updateContactMessageStatus,
};
