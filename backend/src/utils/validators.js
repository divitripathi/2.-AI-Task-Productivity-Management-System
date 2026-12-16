import mongoose from 'mongoose';

export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Pending', 'In Progress', 'Completed'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function validateRegisterInput({ name, email, password }) {
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  }
  if (!isValidEmail(email)) {
    errors.push('Please provide a valid email address.');
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  return errors;
}

export function validateLoginInput({ email, password }) {
  const errors = [];

  if (!isValidEmail(email)) {
    errors.push('Please provide a valid email address.');
  }
  if (!password || typeof password !== 'string') {
    errors.push('Password is required.');
  }

  return errors;
}

export function validateTaskInput(body, { isUpdate = false } = {}) {
  const errors = [];
  const { title, description, priority, status, category, dueDate, steps } = body;

  if (!isUpdate || title !== undefined) {
    if (!title || typeof title !== 'string' || !title.trim()) {
      errors.push('Task title is required.');
    } else if (title.trim().length > 150) {
      errors.push('Task title cannot exceed 150 characters.');
    }
  }

  if (description !== undefined && typeof description !== 'string') {
    errors.push('Description must be text.');
  } else if (typeof description === 'string' && description.length > 2000) {
    errors.push('Description cannot exceed 2000 characters.');
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${PRIORITIES.join(', ')}.`);
  }

  if (status !== undefined && !STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${STATUSES.join(', ')}.`);
  }

  if (category !== undefined && typeof category !== 'string') {
    errors.push('Category must be text.');
  } else if (typeof category === 'string' && category.trim().length > 50) {
    errors.push('Category cannot exceed 50 characters.');
  }

  if (dueDate !== undefined && dueDate !== null && dueDate !== '') {
    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('Due date must be a valid date.');
    }
  }

  if (steps !== undefined) {
    if (!Array.isArray(steps)) {
      errors.push('Steps must be an array.');
    } else {
      const hasInvalidStep = steps.some(
        (step) => !step || typeof step.text !== 'string' || !step.text.trim()
      );
      if (hasInvalidStep) {
        errors.push('Each step must have non-empty text.');
      }
    }
  }

  return errors;
}

