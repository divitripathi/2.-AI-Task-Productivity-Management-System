import {
  generateTaskBreakdown,
  generateTaskDescription,
  generateTaskPlan,
} from '../services/aiService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function requireTitle(title) {
  if (!title || typeof title !== 'string' || !title.trim()) {
    throw new AppError('Please provide a task title for the AI assistant.', 400);
  }
  if (title.trim().length > 150) {
    throw new AppError('Task title cannot exceed 150 characters.', 400);
  }
}

export const suggestDescription = asyncHandler(async (req, res) => {
  const { title, category, priority } = req.body;
  requireTitle(title);

  const result = await generateTaskDescription({ title, category, priority });

  res.status(200).json({
    success: true,
    ...result,
  });
});

export const suggestBreakdown = asyncHandler(async (req, res) => {
  const { title, description, category } = req.body;
  requireTitle(title);

  const result = await generateTaskBreakdown({ title, description, category });

  res.status(200).json({
    success: true,
    ...result,
  });
});

export const suggestPlan = asyncHandler(async (req, res) => {
  const { title, description, priority, category, dueDate } = req.body;
  requireTitle(title);

  const result = await generateTaskPlan({ title, description, priority, category, dueDate });

  res.status(200).json({
    success: true,
    ...result,
  });
});

