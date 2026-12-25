# Scalable Chat Backend

Node.js + TypeScript chat backend using PostgreSQL and Firebase Firestore.

## 1. Set environment variables

Copy the example file:


```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://username:password@localhost:5432/chat_db

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

CORS_ORIGIN=*
```

### PostgreSQL

database named `chat_db`, then put your real username and password in `DATABASE_URL`.

Example:

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/chat_db
```

### Firebase 
. Copy these three fields from the firebase firestore
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY`

## 2. Start the project

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev
```

The server starts at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/health
```

## 3. Open Swagger

Start the server first, then open:

```text
http://localhost:5000/api-docs
```

Use Swagger to try all six APIs:

1. `POST /api/chat/create`
2. `POST /api/chat/{chatId}/message/send`
3. `GET /api/chat/{chatId}/messages`
4. `POST /api/chat/{chatId}/message/{messageId}/read`
5. `POST /api/chat/{chatId}/lastseen`
6. `GET /api/user/{userId}/chats`

Sample user IDs after seeding:

```text
00000000-0000-4000-8000-000000000001
00000000-0000-4000-8000-000000000002
```
