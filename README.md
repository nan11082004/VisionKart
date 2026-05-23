# 👓 VisionKart — Eyewear E-Commerce

Full-stack eyewear store built with **React + Vite** (frontend) and **Laravel + MongoDB Atlas** (backend).

---

## 🚀 Run Locally (VS Code)

### Requirements
- **PHP 8.2+** → [Download](https://windows.php.net/download/) | Enable `extension=php_mongodb` in `php.ini`
- **Composer** → [Download](https://getcomposer.org/)
- **Node.js 20+** → [Download](https://nodejs.org/)

---

### Terminal 1 — Backend (Laravel API)

```bash
# From the eye-glass/ folder:

cp .env.example .env

composer install

php artisan serve
```

> ✅ API running at **http://127.0.0.1:8000**

---

### Terminal 2 — Frontend (React)

```bash
# From the eye-glass/frontend/ folder:

npm install

npm run dev
```

> ✅ Website running at **http://localhost:5173**

---

## 🌐 Open in Browser

**http://localhost:5173**

---

## 🗂 Folder Structure

```
eye-glass/
├── app/                    ← Laravel controllers & models
├── routes/api.php          ← All API endpoints
├── .env.example            ← Copy this to .env (already configured)
└── frontend/
    ├── src/pages/          ← All website pages
    ├── src/components/     ← Navbar, Cart, etc.
    └── src/store/          ← Cart, Wishlist, Auth state
```

---

## 🔑 Test Login

| Email | Password |
|-------|----------|
| demo@visionkart.com | password123 |

Or register a new account at `/register`

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| `composer install` fails | Make sure PHP 8.2+ is installed: `php --version` |
| `ext-mongodb` error | Add `extension=php_mongodb.dll` to your `php.ini` |
| CORS error in browser | Make sure Laravel is running on port 8000 |
| `npm install` fails | Make sure Node 20+: `node --version` |

---

## 📡 Key API Endpoints

```
POST  /api/v1/auth/register   ← Register
POST  /api/v1/auth/login      ← Login
GET   /api/v1/products        ← Products list
GET   /api/v1/categories      ← Categories
POST  /api/v1/orders          ← Place order (requires login)
```
