const { db: pool } = require('../config/db');

// Helper: fetch tags for an article
const getTagsForArticle = async (articleId) => {
  try {
    const [tags] = await pool.query(
      'SELECT tag_name FROM tags WHERE article_id = ?',
      [articleId]
    );
    return tags.map((t) => t.tag_name);
  } catch (err) {
    console.error(`[getTagsForArticle] Error for ID ${articleId}:`, err.message);
    return [];
  }
};

// Helper: replace tags for an article
const replaceTags = async (conn, articleId, tags) => {
  try {
    await conn.query('DELETE FROM tags WHERE article_id = ?', [articleId]);
    if (tags && tags.length > 0) {
      const tagValues = tags.map((tag) => [articleId, tag.trim()]);
      await conn.query('INSERT INTO tags (article_id, tag_name) VALUES ?', [tagValues]);
    }
  } catch (err) {
    console.error(`[replaceTags] Error for ID ${articleId}:`, err.message);
    throw err;
  }
};

// GET /api/articles  — list all articles with search & filter
const getArticles = async (req, res, next) => {
  try {
    const { search, category, tag, page = 1, limit = 12 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = `
      SELECT DISTINCT a.id, a.title, a.summary, a.category, a.created_at, a.updated_at,
             u.username AS author, u.id AS author_id
      FROM articles a
      JOIN users u ON a.author_id = u.id
    `;
    const params = [];

    if (tag) {
      query += ' JOIN tags t ON a.id = t.article_id';
    }

    const conditions = [];
    if (search) {
      conditions.push('(a.title LIKE ? OR a.content LIKE ? OR a.summary LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (category) {
      conditions.push('a.category = ?');
      params.push(category);
    }
    if (tag) {
      conditions.push('t.tag_name LIKE ?');
      params.push(`%${tag}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const [articles] = await pool.query(query, params);

    for (const article of articles) {
      article.tags = await getTagsForArticle(article.id);
    }

    let countQuery = `
      SELECT COUNT(DISTINCT a.id) AS total FROM articles a
      JOIN users u ON a.author_id = u.id
    `;
    const countParams = [];
    if (tag) countQuery += ' JOIN tags t ON a.id = t.article_id';
    if (conditions.length > 0) {
      countQuery += ' WHERE ' + conditions.join(' AND ');
      countParams.push(...params.slice(0, params.length - 2));
    }
    const [countResult] = await pool.query(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      success: true,
      data: articles,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    console.error('[getArticles] Error:', err.message);
    next(err);
  }
};

// GET /api/articles/:id
const getArticleById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, u.username AS author, u.email AS author_email
       FROM articles a
       JOIN users u ON a.author_id = u.id
       WHERE a.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const article = rows[0];
    article.tags = await getTagsForArticle(article.id);

    res.json({ success: true, data: article });
  } catch (err) {
    console.error('[getArticleById] Error:', err.message);
    next(err);
  }
};

// POST /api/articles  — create article (auth required)
const createArticle = async (req, res, next) => {
  console.log('[createArticle] Request received from user:', req.user?.id);
  const conn = await pool.getConnection();
  try {
    const { title, content, summary, category, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const tagArray = tags
      ? (Array.isArray(tags) ? tags : String(tags).split(',').map((t) => t.trim()).filter(Boolean))
      : [];

    await conn.beginTransaction();

    const [result] = await conn.query(
      'INSERT INTO articles (title, content, summary, category, author_id) VALUES (?, ?, ?, ?, ?)',
      [title, content, summary || '', category || 'Other', req.user.id]
    );

    console.log('[createArticle] Article inserted with ID:', result.insertId);

    if (tagArray.length > 0) {
      await replaceTags(conn, result.insertId, tagArray);
    }

    await conn.commit();
    console.log('[createArticle] Transaction committed.');

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: { id: result.insertId, title, category, tags: tagArray },
    });
  } catch (err) {
    console.error('[createArticle] Error (rolling back):', err.message);
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

// PUT /api/articles/:id  — update article (owner only)
const updateArticle = async (req, res, next) => {
  const articleId = req.params.id;
  console.log(`[updateArticle] Update requested for ID ${articleId} by user ${req.user?.id}`);
  
  const conn = await pool.getConnection();
  try {
    const { title, content, summary, category, tags } = req.body;

    const [rows] = await pool.query('SELECT author_id FROM articles WHERE id = ?', [articleId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    
    // Ownership check (ensure comparison works regardless of type)
    if (String(rows[0].author_id) !== String(req.user.id)) {
      console.warn(`[updateArticle] Unauthorized attempt: article owner ${rows[0].author_id} vs requester ${req.user.id}`);
      return res.status(403).json({ success: false, message: 'You can only edit your own articles' });
    }

    const tagArray = tags
      ? (Array.isArray(tags) ? tags : String(tags).split(',').map((t) => t.trim()).filter(Boolean))
      : [];

    await conn.beginTransaction();
    await conn.query(
      'UPDATE articles SET title = ?, content = ?, summary = ?, category = ? WHERE id = ?',
      [title, content, summary || '', category || 'Other', articleId]
    );

    await replaceTags(conn, articleId, tagArray);
    await conn.commit();
    console.log(`[updateArticle] Article ${articleId} updated and transaction committed.`);

    res.json({ success: true, message: 'Article updated successfully' });
  } catch (err) {
    console.error(`[updateArticle] Error for ID ${articleId}:`, err.message);
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
};

// DELETE /api/articles/:id  — delete article (owner only)
const deleteArticle = async (req, res, next) => {
  const articleId = req.params.id;
  try {
    const [rows] = await pool.query('SELECT author_id FROM articles WHERE id = ?', [articleId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    if (String(rows[0].author_id) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You can only delete your own articles' });
    }

    await pool.query('DELETE FROM articles WHERE id = ?', [articleId]);
    console.log(`[deleteArticle] Article ${articleId} deleted.`);
    res.json({ success: true, message: 'Article deleted successfully' });
  } catch (err) {
    console.error(`[deleteArticle] Error for ID ${articleId}:`, err.message);
    next(err);
  }
};

// GET /api/articles/user/mine  — articles by logged-in user
const getMyArticles = async (req, res, next) => {
  try {
    const [articles] = await pool.query(
      `SELECT a.id, a.title, a.summary, a.category, a.created_at, a.updated_at,
              u.username AS author
       FROM articles a
       JOIN users u ON a.author_id = u.id
       WHERE a.author_id = ?
       ORDER BY a.created_at DESC`,
      [req.user.id]
    );

    for (const article of articles) {
      article.tags = await getTagsForArticle(article.id);
    }

    res.json({ success: true, data: articles });
  } catch (err) {
    console.error('[getMyArticles] Error:', err.message);
    next(err);
  }
};

module.exports = { getArticles, getArticleById, createArticle, updateArticle, deleteArticle, getMyArticles };
