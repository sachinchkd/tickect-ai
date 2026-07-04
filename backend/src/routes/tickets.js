import express from 'express';
import { z } from 'zod';
import Ticket from '../models/Ticket.js';
import Comment from '../models/Comment.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

function canViewTicket(user, ticket) {
  return user.role !== 'customer' || ticket.createdBy.toString() === user._id.toString();
}

router.get('/', async (req, res, next) => {
  try {
    const { status, priority, q, mine } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (q) filter.$text = { $search: q };
    if (req.user.role === 'customer' || mine === 'true') filter.createdBy = req.user._id;

    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort({ updatedAt: -1 })
      .limit(100);

    res.json({ tickets });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const schema = z.object({
      title: z.string().min(4).max(160),
      description: z.string().min(10).max(5000),
      priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
      category: z.string().max(80).optional(),
      tags: z.array(z.string()).optional()
    });

    const payload = schema.parse(req.body);
    const ticket = await Ticket.create({
      ...payload,
      createdBy: req.user._id,
      category: payload.category || 'general'
    });

    const populated = await ticket.populate('createdBy', 'name email role');
    req.app.get('io')?.emit('ticket:created', populated);
    res.status(201).json({ ticket: populated });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (!canViewTicket(req.user, ticket)) return res.status(403).json({ message: 'Forbidden' });

    const comments = await Comment.find({ ticket: ticket._id })
      .populate('author', 'name email role')
      .sort({ createdAt: 1 });

    res.json({ ticket, comments });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const schema = z.object({
      status: z.enum(['open', 'in_progress', 'waiting_customer', 'resolved', 'closed']).optional(),
      priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
      category: z.string().max(80).optional(),
      assignedTo: z.string().optional().nullable(),
      tags: z.array(z.string()).optional()
    });

    const payload = schema.parse(req.body);
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (!canViewTicket(req.user, ticket)) return res.status(403).json({ message: 'Forbidden' });
    if (req.user.role === 'customer' && (payload.assignedTo || payload.status === 'closed')) {
      return res.status(403).json({ message: 'Customers cannot perform this update' });
    }

    Object.assign(ticket, payload);
    await ticket.save();
    const populated = await Ticket.findById(ticket._id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');

    req.app.get('io')?.to(`ticket:${ticket._id}`).emit('ticket:updated', populated);
    res.json({ ticket: populated });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/comments', async (req, res, next) => {
  try {
    const schema = z.object({ body: z.string().min(1).max(5000), internal: z.boolean().optional() });
    const payload = schema.parse(req.body);

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    if (!canViewTicket(req.user, ticket)) return res.status(403).json({ message: 'Forbidden' });
    if (req.user.role === 'customer' && payload.internal) {
      return res.status(403).json({ message: 'Customers cannot create internal notes' });
    }

    const comment = await Comment.create({
      ticket: ticket._id,
      author: req.user._id,
      body: payload.body,
      internal: payload.internal || false
    });

    ticket.updatedAt = new Date();
    await ticket.save();

    const populated = await comment.populate('author', 'name email role');
    req.app.get('io')?.to(`ticket:${ticket._id}`).emit('comment:created', populated);
    res.status(201).json({ comment: populated });
  } catch (error) {
    next(error);
  }
});

export default router;
