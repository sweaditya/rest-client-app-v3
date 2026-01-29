import type { NextApiRequest, NextApiResponse } from 'next';
import { db } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { method, url, headers, body } = req.body;

  if (!method || !url) {
    return res.status(400).json({ error: 'Method and URL are required' });
  }

  const startTime = Date.now();
  let response: any;
  let statusCode: number;
  let statusText: string;
  let responseData: string;

  try {
    // Execute the HTTP request
    const fetchOptions: RequestInit = {
      method,
      headers: headers || {},
    };

    if (body && method !== 'GET' && method !== 'HEAD') {
      fetchOptions.body = body;
    }

    const fetchResponse = await fetch(url, fetchOptions);
    statusCode = fetchResponse.status;
    statusText = fetchResponse.statusText;

    // Try to parse as JSON, fallback to text
    const contentType = fetchResponse.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      response = await fetchResponse.json();
      responseData = JSON.stringify(response, null, 2);
    } else {
      responseData = await fetchResponse.text();
      response = responseData;
    }

    const responseTime = Date.now() - startTime;

    // Save to database
    const historyEntry = db.create({
      method,
      url,
      headers: headers || undefined,
      body: body || undefined,
      response: responseData,
      statusCode,
      statusText,
      responseTime,
    });

    res.status(200).json({
      id: historyEntry.id,
      statusCode,
      statusText,
      response,
      responseTime,
      headers: Object.fromEntries(fetchResponse.headers.entries()),
    });
  } catch (error: any) {
    const responseTime = Date.now() - startTime;

    // Save failed request to database
    const historyEntry = db.create({
      method,
      url,
      headers: headers || undefined,
      body: body || undefined,
      response: error.message,
      statusCode: 0,
      statusText: 'Error',
      responseTime,
    });

    res.status(500).json({
      error: error.message,
      id: historyEntry.id,
    });
  }
}
