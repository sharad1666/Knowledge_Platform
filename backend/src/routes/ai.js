const express = require('express');
const router = express.Router();
const { improveContent, summarizeContent, suggestTags } = require('../controllers/aiController');
const { authenticateToken } = require('../middleware/auth');

router.post('/improve', authenticateToken, improveContent);
router.post('/summarize', authenticateToken, summarizeContent);
router.post('/tags', authenticateToken, suggestTags);

module.exports = router;
