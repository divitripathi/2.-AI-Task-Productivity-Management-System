import { Task } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  PRIORITIES,
  STATUSES,
  isValidObjectId,
  validateTaskInput,
} from '../utils/validators.js';

const PRIORITY_WEIGHT = {
  Low: 1,
  Medium: 2,
  High: 3,
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sortTasks(tasks, sortBy = 'createdAt', order = 'desc') {
  const direction = order === 'asc' ? 1 : -1;

  return [...tasks].sort((a, b) => {
    if (sortBy === 'priority') {
      const diff = (PRIORITY_WEIGHT[a.priority] || 0) - (PRIORITY_WEIGHT[b.priority] || 0);
      if (diff !== 0) return diff * direction;
    } else if (sortBy === 'dueDate') {
      // Keep tasks without a due date at the bottom regardless of sort direction
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const diff = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (diff !== 0) return diff * direction;
    }

    return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * direction;
  });
}

function buildStats(tasks) {
  const total = tasks.length;
  const pending = tasks.filter((task) => task.status === 'Pending').length;
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length;
  const completed = tasks.filter((task) => task.status === 'Completed').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, pending, inProgress, completed, completionRate };
}

async function getOwnedTaskOrThrow(taskId, userId) {
  if (!isValidObjectId(taskId)) {
    throw new AppError('Invalid task ID format.', 400);
  }

  const task = await Task.findById(taskId);
  if (!task) {
    throw new AppError('Task not found.', 404);
  }

  if (task.user.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to access this task.', 403);
  }

  return task;
}

export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, category, sortBy = 'createdAt', order = 'desc' } = req.query;

  const filter = { user: req.user._id };

  if (status && status !== 'All') {
    if (!STATUSES.includes(status)) {
      throw new AppError(`Invalid status filter. Use: ${STATUSES.join(', ')}.`, 400);
    }
    filter.status = status;
  }

  if (priority && priority !== 'All') {
    if (!PRIORITIES.includes(priority)) {
      throw new AppError(`Invalid priority filter. Use: ${PRIORITIES.join(', ')}.`, 400);
    }
    filter.priority = priority;
  }

  if (category && category !== 'All') {
    filter.category = category.trim();
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
  }

  const [filteredTasks, allUserTasks] = await Promise.all([
    Task.find(filter).lean(),
    Task.find({ user: req.user._id }).select('status category').lean(),
  ]);

  const sortedTasks = sortTasks(filteredTasks, sortBy, order);
  const stats = buildStats(allUserTasks);
  const categories = [...new Set(allUserTasks.map((t) => t.category).filter(Boolean))].sort();

  res.status(200).json({
    success: true,
    count: sortedTasks.length,
    tasks: sortedTasks,
    stats,
    categories,
  });
});

export const getTaskStats = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).select('status category').lean();
  const stats = buildStats(tasks);
  const categories = [...new Set(tasks.map((t) => t.category).filter(Boolean))].sort();

  res.status(200).json({
    success: true,
    stats,
    categories,
  });
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await getOwnedTaskOrThrow(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    task,
  });
});

export const createTask = asyncHandler(async (req, res) => {
  const errors = validateTaskInput(req.body);
  if (errors.length > 0) {
    throw new AppError(errors.join(' '), 400);
  }

  const { title, description, priority, status, category, dueDate, steps } = req.body;

  const task = await Task.create({
    user: req.user._id,
    title: title.trim(),
    description: description ? description.trim() : '',
    priority: priority || 'Medium',
    status: status || 'Pending',
    category: category && category.trim() ? category.trim() : 'General',
    dueDate: dueDate ? new Date(dueDate) : null,
    steps: Array.isArray(steps)
      ? steps.map((step) => ({ text: step.text.trim(), done: Boolean(step.done) }))
      : [],
  });

  res.status(201).json({
    success: true,
    task,
  });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await getOwnedTaskOrThrow(req.params.id, req.user._id);

  const errors = validateTaskInput(req.body, { isUpdate: true });
  if (errors.length > 0) {
    throw new AppError(errors.join(' '), 400);
  }

  const { title, description, priority, status, category, dueDate, steps } = req.body;

  if (title !== undefined) task.title = title.trim();
  if (description !== undefined) task.description = description.trim();
  if (priority !== undefined) task.priority = priority;
  if (status !== undefined) task.status = status;
  if (category !== undefined) task.category = category.trim() || 'General';
  if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate) : null;
  if (steps !== undefined) {
    task.steps = steps.map((step) => ({
      text: step.text.trim(),
      done: Boolean(step.done),
    }));
  }

  await task.save();

  res.status(200).json({
    success: true,
    task,
  });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await getOwnedTaskOrThrow(req.params.id, req.user._id);
  await task.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
  });
});

