const db = require("../config/db");

async function submitContact(req, res, next) {
  try {
    const { name, email, phone, subject, message } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: "Please enter your name." });
    }
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (!subject || String(subject).trim().length < 3) {
      return res.status(400).json({ error: "Please enter a subject." });
    }
    if (!message || String(message).trim().length < 10) {
      return res.status(400).json({ error: "Message must be at least 10 characters." });
    }

    const inserted = await db.query(
      `INSERT INTO contact_messages (name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, subject, status, created_at`,
      [
        String(name).trim(),
        cleanEmail,
        phone ? String(phone).trim() : null,
        String(subject).trim(),
        String(message).trim(),
      ]
    );

    return res.status(201).json({
      message: "Thank you for contacting LUXE JEWELS. Our concierge team will respond within 24 hours.",
      inquiry: inserted.rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

async function subscribeNewsletter(req, res, next) {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }

    const existing = await db.query("SELECT id FROM newsletter_subscribers WHERE email = $1", [
      email,
    ]);
    if (existing.rows.length > 0) {
      return res.json({
        message: "You are already subscribed to the LUXE JEWELS private preview list.",
      });
    }

    await db.query("INSERT INTO newsletter_subscribers (email) VALUES ($1)", [email]);
    return res.status(201).json({
      message: "Welcome to LUXE JEWELS Private Circle. Watch your inbox for curated previews.",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  submitContact,
  subscribeNewsletter,
};
