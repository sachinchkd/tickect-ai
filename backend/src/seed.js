import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Ticket from './models/Ticket.js';
import Comment from './models/Comment.js';
import KnowledgeArticle from './models/KnowledgeArticle.js';

await connectDB();

await Promise.all([
  User.deleteMany({}),
  Ticket.deleteMany({}),
  Comment.deleteMany({}),
  KnowledgeArticle.deleteMany({})
]);

const admin = await User.create({ name: 'Admin User', email: 'admin@example.com', password: 'password123', role: 'admin' });
const agent = await User.create({ name: 'Support Agent', email: 'agent@example.com', password: 'password123', role: 'agent' });
const customer = await User.create({ name: 'Demo Customer', email: 'customer@example.com', password: 'password123', role: 'customer' });

await KnowledgeArticle.create([
  {
    title: 'Troubleshooting login and JWT token errors',
    body: 'Ask for the exact error, user email, browser, timestamp, and recent password reset activity. Check token expiry, JWT secret mismatch, cookie settings, and CORS configuration.',
    tags: ['authentication', 'jwt', 'login'],
    createdBy: admin._id
  },
  {
    title: 'Production outage first response checklist',
    body: 'Confirm user impact, service status, recent deployments, database health, error logs, and infrastructure metrics. Open an incident channel for critical issues.',
    tags: ['incident', 'production', 'critical'],
    createdBy: admin._id
  },
  {
    title: 'Billing issue support flow',
    body: 'Verify subscription plan, invoice ID, payment gateway response, billing email, tax details, and retry status before escalating to finance.',
    tags: ['billing', 'payment'],
    createdBy: admin._id
  }
]);

const ticket = await Ticket.create({
  title: 'Production login is failing for multiple users',
  description: 'Users cannot log in after the latest deployment. The dashboard shows a token invalid error and customers are blocked from using the app.',
  status: 'open',
  priority: 'high',
  category: 'authentication',
  createdBy: customer._id,
  assignedTo: agent._id
});

await Comment.create({
  ticket: ticket._id,
  author: customer._id,
  body: 'This started around 10 AM after the release. It is affecting our operations team.'
});

console.log('Seed complete');
console.log('Admin: admin@example.com / password123');
console.log('Agent: agent@example.com / password123');
console.log('Customer: customer@example.com / password123');
await mongoose.disconnect();
