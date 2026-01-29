# API Nexus - REST Client (Pure JavaScript Edition)

🎉 **ZERO COMPILATION** - Works on any Windows PC without build tools!

## Why V3?

Previous versions used SQLite (native module) → needed compilation → failed on Windows.

**This version uses JSON file storage** → pure JavaScript → works everywhere!

## Features

✅ **HTTP Methods**: GET, POST, PUT, DELETE, PATCH
✅ **Custom Headers**: JSON format
✅ **Request Body**: Full payload support
✅ **Response Display**: Formatted JSON/text
✅ **Request History**: Persistent storage
✅ **Pagination**: 20 items per page
✅ **Click to Replay**: Load any historical request
✅ **Delete Items**: Remove unwanted history
✅ **Response Time**: Performance tracking
✅ **Status Colors**: Visual feedback
✅ **Beautiful UI**: Retro-tech terminal aesthetic

## Installation

```bash
cd rest-client-app-v3
npm install
npm run dev
```

Open `http://localhost:3000`

**That's it!** No compilation, no errors.

## Quick Test

Try this:
```
Method: GET
URL: https://jsonplaceholder.typicode.com/posts/1
Click: EXECUTE
```

## Technology Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Framer Motion** - Animations
- **JSON File Storage** - Pure JS database

## Data Storage

Request history is saved in `data/requests.json`:

```json
[
  {
    "id": 1,
    "method": "GET",
    "url": "https://api.example.com",
    "statusCode": 200,
    "responseTime": 234,
    "createdAt": "2026-01-28T..."
  }
]
```

## File Structure

```
rest-client-app-v3/
├── lib/db.ts              # JSON file database
├── pages/api/
│   ├── execute.ts        # Execute HTTP requests
│   ├── history.ts        # Get paginated history
│   └── history/[id].ts   # Get/delete single item
├── pages/index.tsx       # Main UI
└── data/requests.json    # Your data (auto-created)
```

## Performance

Perfect for development and moderate use (1-10K requests).

For production with 100K+ requests, migrate to PostgreSQL (just replace `lib/db.ts`).

## Backup Your Data

```bash
copy data\requests.json backup.json
```

## Why This Works on Windows

| Component | V1/V2 | V3 (This) |
|-----------|-------|-----------|
| Database | SQLite (native) | JSON (pure JS) |
| Compilation | Required | None |
| Dependencies | node-gyp, Python | None |
| Works on Windows | ❌ | ✅ |

## API Endpoints

### POST /api/execute
Execute HTTP request and save to history

### GET /api/history?page=1&limit=20
Get paginated request history

### GET /api/history/[id]
Get specific request details

### DELETE /api/history/[id]
Delete request from history

## Production Deployment

```bash
npm run build
npm start
```

Deploy to Vercel, Netlify, or any Node.js host.

## License

MIT - Free for personal and commercial use

---

**Finally, a version that just works!** 🎉

No compilation errors. No build tools. Just pure JavaScript.
