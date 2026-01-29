import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const item = db.findOne(parseInt(id as string));

      if (!item) {
        return res.status(404).json({ error: 'Request not found' });
      }

      res.status(200).json(item);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  } else if (req.method === 'DELETE') {
    try {
      const deleted = db.delete(parseInt(id as string));

      if (!deleted) {
        return res.status(404).json({ error: 'Request not found' });
      }

      res.status(200).json({ message: 'Request deleted' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
