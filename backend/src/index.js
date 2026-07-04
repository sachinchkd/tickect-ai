import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import ticketRoutes from './routes/tickets.js';
import knowledgeRoutes from './routes/knowledge.js';
import aiRoutes from './routes/ai.js';
import { errorHandler, notFound } from './middleware/error.js';

const app = express();
const server = http.createServer(app);
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: { origin: clientUrl, methods: ['GET', 'POST', 'PATCH', 'DELETE'] }
});
app.set('io', io);

app.use(helmet());
app.use(cors({ origin: clientUrl }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }));

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'ai-supporthub-backend' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/kb', knowledgeRoutes);
app.use('/api/ai', aiRoutes);

io.on('connection', (socket) => {
  socket.on('ticket:subscribe', (ticketId) => {
    socket.join(`ticket:${ticketId}`);
  });

  socket.on('ticket:unsubscribe', (ticketId) => {
    socket.leave(`ticket:${ticketId}`);
  });
});

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
await connectDB();
server.listen(port, () => console.log(`API listening on http://localhost:${port}`));
