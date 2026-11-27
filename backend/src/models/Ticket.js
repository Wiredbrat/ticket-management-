import mongoose from 'mongoose';

import {
  CATEGORY_VALUES,
  DEFAULT_TICKET_PRIORITY,
  PRIORITY_VALUES,
  STATUSES,
  STATUS_VALUES,
} from '../config/constants/tickets.js';

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORY_VALUES,
    },
    priority: {
      type: String,
      enum: PRIORITY_VALUES,
      default: DEFAULT_TICKET_PRIORITY,
      index: true,
    },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: STATUSES.OPEN,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        ret.id = ret._id.toString();
        ret.code = `TKT-${ret._id.toString().slice(-6).toUpperCase()}`;
        delete ret._id;
        return ret;
      },
    },
  },
);

ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ assignedTo: 1, createdAt: -1 });
ticketSchema.index({ updatedAt: -1 });
ticketSchema.index({ title: 'text', description: 'text' });

export const Ticket = mongoose.model('Ticket', ticketSchema);
