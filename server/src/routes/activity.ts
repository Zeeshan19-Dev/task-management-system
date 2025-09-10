import { Router } from 'express';
import { Activity } from '../models/Activity.js';

const router = Router();

router.get('/', async (_req, res) => {
  const items = await Activity.find().sort({ createdAt: -1 }).limit(100);
  res.json(items);
});

export default router;


