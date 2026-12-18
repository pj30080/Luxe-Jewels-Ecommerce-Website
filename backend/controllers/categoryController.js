const db = require("../config/db");
const { slugify } = require("../utils/formatters");

async function listCategories(req, res, next) {
  try {
    const result = await db.query(
      `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.created_at,
              COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.id ASC`
    );

    const categories = result.rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      slug: row.slug,
      description: row.description || "",
      image_url: row.image_url || "",
      product_count: Number(row.product_count || 0),
    }));

    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, description, image_url } = req.body || {};
    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: "Category name is required." });
    }

    const cleanName = String(name).trim();
    const slug = slugify(cleanName);
    const existing = await db.query("SELECT id FROM categories WHERE slug = $1", [slug]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Category already exists." });
    }

    const result = await db.query(
      `INSERT INTO categories (name, slug, description, image_url)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, slug, description, image_url, created_at`,
      [
        cleanName,
        slug,
        description ? String(description).trim() : "",
        image_url ? String(image_url).trim() : "",
      ]
    );

    return res.status(201).json({
      message: "Category created.",
      category: { ...result.rows[0], id: Number(result.rows[0].id), product_count: 0 },
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid category id." });

    const result = await db.query("DELETE FROM categories WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Category not found." });
    }

    return res.json({ message: "Category deleted." });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listCategories,
  createCategory,
  deleteCategory,
};
