import fs from 'fs';
import path from 'path';

export interface RequestHistory {
  id: number;
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: string;
  response?: string;
  statusCode?: number;
  statusText?: string;
  responseTime?: number;
  createdAt: string;
  updatedAt: string;
}

const DB_PATH = path.join(process.cwd(), 'data', 'requests.json');

// Ensure data directory and file exist
function ensureDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify([], null, 2));
  }
}

// Read all records
function readDB(): RequestHistory[] {
  ensureDB();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

// Write all records
function writeDB(data: RequestHistory[]) {
  ensureDB();
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Get next ID
function getNextId(records: RequestHistory[]): number {
  if (records.length === 0) return 1;
  return Math.max(...records.map(r => r.id)) + 1;
}

export const db = {
  // Create a new record
  create(data: Omit<RequestHistory, 'id' | 'createdAt' | 'updatedAt'>): RequestHistory {
    const records = readDB();
    const newRecord: RequestHistory = {
      ...data,
      id: getNextId(records),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    records.push(newRecord);
    writeDB(records);
    return newRecord;
  },

  // Find all with pagination
  findAll(options: { limit?: number; offset?: number } = {}): { items: RequestHistory[]; total: number } {
    const records = readDB();
    // Sort by createdAt descending (newest first)
    const sorted = records.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    const limit = options.limit || 20;
    const offset = options.offset || 0;
    
    return {
      items: sorted.slice(offset, offset + limit),
      total: records.length,
    };
  },

  // Find one by ID
  findOne(id: number): RequestHistory | null {
    const records = readDB();
    return records.find(r => r.id === id) || null;
  },

  // Delete one by ID
  delete(id: number): boolean {
    const records = readDB();
    const filtered = records.filter(r => r.id !== id);
    if (filtered.length === records.length) return false;
    writeDB(filtered);
    return true;
  },

  // Clear all (for testing)
  clear() {
    writeDB([]);
  }
};
