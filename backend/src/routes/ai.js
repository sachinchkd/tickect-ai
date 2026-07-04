import express from 'express';
import { z } from 'zod';
import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import { protect, requireRole } from '../middleware/auth.js';
import { classifyTicket, draftReply, summarizeTicket } from '../services/aiService.js';
import { searchKnowledgeBase } from '../services/kbSearch.js';

const router = express.Router();
router.use(protect);

async function getTicketWithComments(req, res) {
  const ticket = await Ticket.findById(req.params.id)
    .populate('createdBy', 'name email role')
    .populate('assignedTo', 'name email role');

  if (!ticket) {
    res.status(404).json({ message: 'Ticket not found' });
    return null;
  }

  if (req.user.role === 'customer' && ticket.createdBy._id.toString() !== req.user._id.toString()) {
    res.status(403).json({ message: 'Forbidden' });
    return null;
  }

  const comments = await Comment.find({ ticket: ticket._id })
    .populate('author', 'name email role')
    .sort({ createdAt: 1 });

  return { ticket, comments };
}

router.post('/tickets/:id/classify', requireRole('admin', 'agent'), async (req, res, next) => {
  try {
    const data = await getTicketWithComments(req, res);
    if (!data) return;

    const ai = await classifyTicket(data);
    data.ticket.category = ai.category;
    data.ticket.priority = ai.priority;
    data.ticket.aiSentiment = ai.sentiment;
    data.ticket.aiConfidence = ai.confidence;
    data.ticket.tags = Array.from(new Set([...(data.ticket.tags || []), ...(ai.tags || [])]));
    data.ticket.aiSummary = ai.summary;
    await data.ticket.save();

    req.app.get('io')?.to(`ticket:${data.ticket._id}`).emit('ticket:updated', data.ticket);
    res.json({ ai, ticket: data.ticket });
  } catch (error) {
    next(error);
  }
});

router.post('/tickets/:id/summarize', async (req, res, next) => {
  try {
    const data = await getTicketWithComments(req, res);
    if (!data) return;

    const summary = await summarizeTicket(data);
    data.ticket.aiSummary = summary;
    await data.ticket.save();
    res.json({ summary });
  } catch (error) {
    next(error);
  }
});

router.post('/tickets/:id/draft-reply', requireRole('admin', 'agent'), async (req, res, next) => {
  try {
    const schema = z.object({ tone: z.enum(['professional', 'friendly', 'concise']).optional() });
    const { tone } = schema.parse(req.body || {});
    const data = await getTicketWithComments(req, res);
    if (!data) return;

    const articles = await searchKnowledgeBase(`${data.ticket.title} ${data.ticket.description}`, 3);
    const reply = await draftReply({ ...data, articles, tone: tone || 'professional' });
    res.json({ reply, articles });
  } catch (error) {
    next(error);
  }
});

export default router;
