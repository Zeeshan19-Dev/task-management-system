import { Router } from 'express';
import type { Request } from 'express';
import { Task, TASK_STATUSES } from '../models/Task.js';
import { Activity } from '../models/Activity.js';

type AppRequest = Request & { app: any };

const router = Router();

router.get('/', async (_req, res) => {
  const tasks = await Task.find().sort({ updatedAt: -1 });
  res.json(tasks);
});

router.post('/', async (req: AppRequest, res) => {
  const { title, description = '', assignedTo = '', status = 'todo', user = 'System' } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  if (!TASK_STATUSES.includes(status)) return res.status(400).json({ error: 'invalid status' });
  const task = await Task.create({ title, description, assignedTo, status });
  await Activity.create({ action: 'created', user, taskId: String(task._id), meta: { title } });
  req.app.get('io').emit('task:created', task);
  req.app.get('io').emit('activity:created', { action: 'created', user, taskId: String(task._id), meta: { title }, createdAt: new Date().toISOString() });
  res.status(201).json(task);
});

router.put('/:id', async (req: AppRequest, res) => {
  const { id } = req.params;
  const updates = req.body || {};
  const user = updates.user || 'System';
  if (updates.status && !TASK_STATUSES.includes(updates.status)) {
    return res.status(400).json({ error: 'invalid status' });
  }
  const before = await Task.findById(id);
  if (!before) return res.status(404).json({ error: 'not found' });
  const task = await Task.findByIdAndUpdate(id, updates, { new: true });
  if (!task) return res.status(404).json({ error: 'not found' });

  if (updates.status && before.status !== updates.status) {
    await Activity.create({
      action: 'moved',
      user,
      taskId: String(task._id),
      meta: { from: before.status, to: updates.status },
    });
    req.app.get('io').emit('activity:created', { action: 'moved', user, taskId: String(task._id), meta: { from: before.status, to: updates.status }, createdAt: new Date().toISOString() });
  } else {
    await Activity.create({ action: 'updated', user, taskId: String(task._id), meta: updates });
    req.app.get('io').emit('activity:created', { action: 'updated', user, taskId: String(task._id), meta: updates, createdAt: new Date().toISOString() });
  }

  req.app.get('io').emit('task:updated', task);
  res.json(task);
});

router.delete('/:id', async (req: AppRequest, res) => {
  const { id } = req.params;
  const user = (req.body && req.body.user) || 'System';
  const task = await Task.findByIdAndDelete(id);
  if (!task) return res.status(404).json({ error: 'not found' });
  await Activity.create({ action: 'deleted', user, taskId: String(task._id), meta: { title: task.title } });
  req.app.get('io').emit('task:deleted', { _id: id });
  req.app.get('io').emit('activity:created', { action: 'deleted', user, taskId: String(id), meta: { title: task.title }, createdAt: new Date().toISOString() });
  res.json({ ok: true });
});

export default router;


