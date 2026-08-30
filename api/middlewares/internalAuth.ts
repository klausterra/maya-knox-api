import type { Request, Response, NextFunction } from 'express';

export function requireInternalKey(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const expected = process.env.KNOX_INTERNAL_API_KEY;
  if (!expected) {
    res.status(503).json({ error: 'Internal API key not configured' });
    return;
  }
  const provided =
    req.header('x-knox-internal-key') ?? req.header('x-internal-api-key');
  if (provided !== expected) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}
