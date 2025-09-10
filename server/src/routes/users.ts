import { Router } from 'express';

const USERS = [
  { id: 'u1', name: 'Alice' },
  { id: 'u2', name: 'Bob' },
  { id: 'u3', name: 'Charlie' },
];

const router = Router();

router.get('/', (_req, res) => {
  res.json(USERS);
});

export default router;


