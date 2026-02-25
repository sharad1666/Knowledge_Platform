const express = require('express');
const router = express.Router();
const {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getMyArticles,
} = require('../controllers/articleController');
const { authenticateToken } = require('../middleware/auth');

// Public routes
router.get('/', getArticles);
router.get('/user/mine', authenticateToken, getMyArticles);
router.get('/:id', getArticleById);

// Protected routes
router.post('/', authenticateToken, createArticle);
router.put('/:id', authenticateToken, updateArticle);
router.delete('/:id', authenticateToken, deleteArticle);

module.exports = router;
