const db = require("../config/db");

async function createOrder(req, res, next) {
  try {
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      state,
      pincode,
      payment_method = "Cash on Delivery",
      notes = "",
      items: clientItems,
    } = req.body || {};

    if (!customer_name || String(customer_name).trim().length < 2) {
      return res.status(400).json({ error: "Customer name is required." });
    }
    if (!customer_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(customer_email).trim())) {
      return res.status(400).json({ error: "Valid email address is required." });
    }
    if (!customer_phone || String(customer_phone).trim().length < 7) {
      return res.status(400).json({ error: "Valid phone number is required." });
    }
    if (!shipping_address || String(shipping_address).trim().length < 5) {
      return res.status(400).json({ error: "Full shipping address is required." });
    }
    if (!city || !state || !pincode) {
      return res.status(400).json({ error: "City, state, and PIN code are required." });
    }

    const allowedPayments = ["Cash on Delivery", "Simulated UPI", "Simulated Card"];
    const chosenPayment = allowedPayments.includes(payment_method)
      ? payment_method
      : "Cash on Delivery";

    const result = await db.withTransaction(async (tx) => {
      let sourceItems = Array.isArray(clientItems) ? clientItems : [];

      if (sourceItems.length === 0) {
        const cartRes = await tx.query(
          "SELECT product_id, quantity, selected_size FROM cart_items WHERE user_id = $1",
          [req.user.id]
        );
        sourceItems = cartRes.rows;
      }

      if (sourceItems.length === 0) {
        const err = new Error("Your shopping bag is empty.");
        err.status = 400;
        throw err;
      }

      let subtotal = 0;
      let discountAmount = 0;
      const verifiedItems = [];

      for (const item of sourceItems) {
        const productId = Number(item.product_id);
        const qty = Math.max(1, Number(item.quantity) || 1);
        const selectedSize = String(item.selected_size || "Standard");

        const prodRes = await tx.query("SELECT * FROM products WHERE id = $1", [productId]);
        if (prodRes.rows.length === 0) {
          const err = new Error(`Product ID ${productId} is no longer available.`);
          err.status = 400;
          throw err;
        }
        const product = prodRes.rows[0];
        if (Number(product.stock) < qty) {
          const err = new Error(`Insufficient stock for "${product.name}". Only ${product.stock} left.`);
          err.status = 400;
          throw err;
        }

        const unitPrice = Number(product.price);
        const origPrice = product.original_price ? Number(product.original_price) : unitPrice;
        const lineTotal = unitPrice * qty;
        subtotal += lineTotal;
        if (origPrice > unitPrice) {
          discountAmount += (origPrice - unitPrice) * qty;
        }

        verifiedItems.push({
          product_id: Number(product.id),
          product_name: product.name,
          product_image: product.image_url,
          selected_size: selectedSize,
          quantity: qty,
          unit_price: unitPrice,
          line_total: lineTotal,
        });

        await tx.query("UPDATE products SET stock = stock - $1 WHERE id = $2", [
          qty,
          product.id,
        ]);
      }

      const shippingFee = subtotal >= 10000 ? 0 : 499;
      const totalAmount = subtotal + shippingFee;
      const orderNumber = `LJ-${Date.now().toString().slice(-6)}-${Math.floor(
        100 + Math.random() * 900
      )}`;
      const paymentStatus =
        chosenPayment === "Cash on Delivery"
          ? "cod_payable_on_delivery"
          : "simulated_demo_unpaid";

      const orderRes = await tx.query(
        `INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_phone,
          shipping_address, city, state, pincode,
          payment_method, payment_status, order_status,
          subtotal, discount_amount, shipping_fee, total_amount, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'Pending', $12, $13, $14, $15, $16)
        RETURNING *`,
        [
          orderNumber,
          req.user.id,
          String(customer_name).trim(),
          String(customer_email).trim().toLowerCase(),
          String(customer_phone).trim(),
          String(shipping_address).trim(),
          String(city).trim(),
          String(state).trim(),
          String(pincode).trim(),
          chosenPayment,
          paymentStatus,
          subtotal,
          discountAmount,
          shippingFee,
          totalAmount,
          notes ? String(notes).trim() : "",
        ]
      );

      const order = orderRes.rows[0];
      for (const line of verifiedItems) {
        await tx.query(
          `INSERT INTO order_items (
            order_id, product_id, product_name, product_image, selected_size,
            quantity, unit_price, line_total
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            order.id,
            line.product_id,
            line.product_name,
            line.product_image,
            line.selected_size,
            line.quantity,
            line.unit_price,
            line.line_total,
          ]
        );
      }

      await tx.query("DELETE FROM cart_items WHERE user_id = $1", [req.user.id]);

      return { order, items: verifiedItems };
    });

    return res.status(201).json({
      message: "Order placed successfully.",
      payment_notice:
        result.order.payment_method === "Cash on Delivery"
          ? "Pay upon insured delivery."
          : "Demo checkout recorded without charging a real payment gateway.",
      order: {
        ...result.order,
        id: Number(result.order.id),
        subtotal: Number(result.order.subtotal),
        discount_amount: Number(result.order.discount_amount),
        shipping_fee: Number(result.order.shipping_fee),
        total_amount: Number(result.order.total_amount),
        items: result.items,
      },
    });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    return next(err);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const ordersRes = await db.query(
      "SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC",
      [req.user.id]
    );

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
        items: itemsRes.rows.map((it) => ({
          ...it,
          id: Number(it.id),
          product_id: it.product_id ? Number(it.product_id) : null,
          quantity: Number(it.quantity),
          unit_price: Number(it.unit_price),
          line_total: Number(it.line_total),
        })),
      });
    }

    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const orderId = Number(req.params.id);
    if (!orderId) return res.status(400).json({ error: "Invalid order ID." });

    const orderRes = await db.query("SELECT * FROM orders WHERE id = $1", [orderId]);
    if (orderRes.rows.length === 0) {
      return res.status(404).json({ error: "Order not found." });
    }

    const order = orderRes.rows[0];
    if (Number(order.user_id) !== Number(req.user.id) && req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied." });
    }

    const itemsRes = await db.query(
      "SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC",
      [order.id]
    );

    return res.json({
      order: {
        ...order,
        id: Number(order.id),
        subtotal: Number(order.subtotal),
        discount_amount: Number(order.discount_amount),
        shipping_fee: Number(order.shipping_fee),
        total_amount: Number(order.total_amount),
        items: itemsRes.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
};
