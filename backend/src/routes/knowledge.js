import express from 'express';
import { z } from 'zod';
import KnowledgeArticle from '../models/KnowledgeArticle.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const { q } = req.query;
    const filter = q ? { $text: { $search: q } } : {};
    const articles = await KnowledgeArticle.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ updatedAt: -1 })
      .limit(100);
    res.json({ articles });
  } catch (error) {
    next(error);
  }
});

router.post('/', requireRole('admin', 'agent'), async (req, res, next) => {
  try {
    const schema = z.object({
      title: z.string().min(4).max(160),
      body: z.string().min(10).max(8000),
      tags: z.array(z.string()).optional()
    });
    const payload = schema.parse(req.body);
    const article = await KnowledgeArticle.create({ ...payload, createdBy: req.user._id });
    res.status(201).json({ article });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireRole('admin', 'agent'), async (req, res, next) => {
  try {
    const article = await KnowledgeArticle.findByIdAndDelete(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });
    res.json({ message: 'Article deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
