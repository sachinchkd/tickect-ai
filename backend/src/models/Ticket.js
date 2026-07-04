import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'waiting_customer', 'resolved', 'closed'],
      default: 'open'
    },
    priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    category: { type: String, default: 'general', trim: true },
    tags: [{ type: String, trim: true }],
    aiSummary: { type: String, default: '' },
    aiSentiment: { type: String, enum: ['positive', 'neutral', 'negative', 'urgent'], default: 'neutral' },
    aiConfidence: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

ticketSchema.index({ title: 'text', description: 'text', category: 1, status: 1, priority: 1 });

export default mongoose.model('Ticket', ticketSchema);
