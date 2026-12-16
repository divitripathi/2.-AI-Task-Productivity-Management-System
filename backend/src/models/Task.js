import mongoose from 'mongoose';
import { PRIORITIES, STATUSES } from '../utils/validators.js';

const stepSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    done: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: 'Medium',
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'Pending',
    },
    category: {
      type: String,
      trim: true,
      maxlength: [50, 'Category cannot exceed 50 characters'],
      default: 'General',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    steps: {
      type: [stepSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ user: 1, status: 1, priority: 1 });

export const Task = mongoose.model('Task', taskSchema);

