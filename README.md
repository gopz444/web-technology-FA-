Blogging Platform - Starter Template
====================================
What's included:
- backend/ : Node.js + Express + Mongoose (MongoDB). JWT auth. APIs for posts, comments, likes, tags.
- frontend/: Bootstrap + Vanilla JS frontend (editor, login/register, post list, view post).

Quick start (backend):
1. cd backend
2. npm install
3. Set env variables (example .env):
   PORT=4000
   MONGO_URI=mongodb://localhost:27017/blogdb
   JWT_SECRET=your_jwt_secret
4. npm run dev   (uses nodemon) or node server.js

Quick start (frontend):
1. Open frontend/index.html in your browser (or serve with a static server).
2. Frontend expects backend at http://localhost:4000 by default. Change API_BASE in frontend/js/config.js if needed.

Notes:
- This is a starter template, not production-ready. Add validation, error handling, rate limiting, HTTPS, CSRF protections for production.
- For testing JWT flow, register a user then login to get token.
