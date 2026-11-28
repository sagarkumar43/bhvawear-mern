# BHVA textiles — Full-Stack (MERN) Version

The SutraWeave fabric catalogue website, now fully dynamic:

- **Frontend:** React 18 + Vite + React Router + Bootstrap 5 + Swiper (`client/`)
- **Backend:** Node.js + Express + MongoDB (Mongoose) + Multer for image uploads (`server/`)
- **Admin panel:** `http://localhost:5173/BHVA-Dashboard/`. It opens **only** at this exact path. `/admin`, `/dashboard` and `/bhva-dashboard` all show the normal 404 page.

Everything on the website comes from MongoDB and can be edited in the admin panel: products, categories, collections, hero slider, testimonials, company details, social links, numbers and client names. Every form on the site saves to the database: Get a Quote, Request a Callback, the Enquiry page, Contact and Newsletter.

---

## 1. Requirements

- **Node.js 18 or newer**
- **MongoDB**, either:
  - local: install [MongoDB Community Server](https://www.mongodb.com/try/download/community), which runs on `mongodb://127.0.0.1:27017`, or
  - cloud: create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy its connection string.

## 2. Setup (first time)

```bash
# 1) Install all dependencies (root + server + client)
npm run install:all

# 2) Create the server config
cp server/.env.example server/.env       # Windows: copy server\.env.example server\.env
#    then open server/.env and set MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 3) Load the starting catalogue (20 fabrics, 10 categories, 4 collections, slides, testimonials)
npm run seed

# 4) Start the API and the website together
npm run dev
```

Then open:

| URL                                   | What             |
| ------------------------------------- | ---------------- |
| http://localhost:5173                 | Website          |
| http://localhost:5173/BHVA-Dashboard/ | Admin panel      |
| http://localhost:5000/api/health      | API health check |

**Default admin login** (from `server/.env`): `admin@sutraweave.com` / `Admin@12345`. Change the password after you log in, under **My Account**.

> The admin account is created automatically the first time the server starts, but only if no admin exists yet. Changing `ADMIN_PASSWORD` later does not change an existing account. Use **My Account** in the panel for that.

## 3. Admin panel features

| Section                      | What you can do                                                                                                                                                                                                                                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Dashboard**                | New-lead count, leads in the last 30 days, a 14-day chart, leads by form type, recent submissions, most-enquired fabrics                                                                                                                                                                                                                                     |
| **Products**                 | Search and filter by category, show or hide with one click, add, edit and delete. Edit every field: name, URL code, category, collections, popularity, date, descriptions, composition, GSM, width, weave, finish, MOQ, patterns, applications, extra specs, colours (with colour picker and a linked image), and **multiple image uploads with reordering** |
| **Categories / Collections** | Add, edit and delete, with image upload, Bootstrap icon, description, display order and show/hide. A category that still has products cannot be deleted                                                                                                                                                                                                      |
| **Hero Slider**              | Home-page slides: background image, heading, text, buttons and links, optional search box. Wrap words in `*asterisks*` to show them in gold italics                                                                                                                                                                                                          |
| **Testimonials**             | Customer quotes with star rating and order                                                                                                                                                                                                                                                                                                                   |
| **Site Settings**            | Phone, mobile, WhatsApp, emails, address, hours, GSTIN, map location, footer text, social links, numbers (years, clients, qualities, countries), client names                                                                                                                                                                                                |
| **Enquiries**                | Every form submission, with tabs by type, status (New, In progress, Closed), search, pagination, a detail view, internal notes, WhatsApp and email reply buttons, delete, and **CSV export**                                                                                                                                                                 |
| **My Account**               | Change name, login email and password                                                                                                                                                                                                                                                                                                                        |

Changes appear on the website after a page refresh.

## 4. Project structure

```
sutraweave-mern/
├── package.json            # root scripts: dev, seed, build, start
├── client/                 # React website + admin panel (Vite)
│   ├── vite.config.js      # proxies /api and /uploads to the server in dev
│   ├── public/images/      # logo, placeholder and page-banner images
│   └── src/
│       ├── api/client.js           # fetch wrapper (+ mediaUrl for uploaded images)
│       ├── context/SiteContext.jsx # loads /api/site, provides catalogue + settings
│       ├── pages/                  # public pages
│       ├── components/             # header, footer, cards, modals, carousels…
│       └── admin/                  # admin panel (separate lazy-loaded bundle)
│           ├── config.js           # ADMIN_PATH = /BHVA-Dashboard
│           ├── AuthContext.jsx     # JWT login / logout
│           ├── components/         # layout, ResourceManager (generic CRUD), UI bits
│           └── pages/              # Dashboard, Products, ProductForm, Enquiries, Settings…
└── server/
    ├── .env.example
    ├── uploads/            # uploaded images (served at /uploads/...)
    └── src/
        ├── index.js        # Express app
        ├── models/         # Product, Category, Collection, HeroSlide, Testimonial, Setting, Submission, Admin
        ├── routes/public.js        # GET /api/site, POST /api/submissions
        ├── routes/admin/           # login + protected CRUD, uploads, stats, CSV export
        ├── middleware/     # auth (JWT), upload (Multer), errors
        └── seed/           # starter data + images, npm run seed
```

## 5. API overview

**Public**

| Method | Endpoint           | Purpose                                                                                                                          |
| ------ | ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/api/site`        | Settings, categories, collections, products, hero slides and testimonials in one request                                         |
| POST   | `/api/submissions` | `{ type: "quote" \| "callback" \| "enquiry" \| "contact" \| "newsletter", ...fields }`. Validated on the server and rate-limited |

**Admin** (all except login need `Authorization: Bearer <token>`)

| Method               | Endpoint                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| POST                 | `/api/admin/login`                                                                                     |
| GET / PUT            | `/api/admin/me`, `/api/admin/account`, `/api/admin/settings`                                           |
| GET                  | `/api/admin/stats`                                                                                     |
| CRUD                 | `/api/admin/products` (multipart: `data` JSON + `images[]` files)                                      |
| CRUD                 | `/api/admin/categories`, `/collections`, `/hero-slides` (multipart: `data` + `image`), `/testimonials` |
| GET / PATCH / DELETE | `/api/admin/submissions`, `/api/admin/submissions/export.csv`                                          |

## 6. Useful commands

```bash
npm run dev          # API (5000) + website (5173) with live reload
npm run seed         # fill an EMPTY database with the starter catalogue
npm run seed:reset   # wipe catalogue/content and re-import (keeps enquiries & admin accounts)
npm run build        # build the React site into client/dist
npm start            # production: the Express server also serves client/dist
```

## 7. Going live

1. In `server/.env` set `NODE_ENV=production`, a long random `JWT_SECRET`, your Atlas `MONGODB_URI`, and `CLIENT_URL` set to your domain.
2. Run `npm run install:all`, then `npm run build`, then `npm start`. One Node server on `PORT` serves the API, the uploaded images and the website. The admin panel is at `https://yourdomain.com/BHVA-Dashboard/`.
3. Keep the `server/uploads/` folder on persistent storage and back it up together with the database.
4. If you host the website separately (e.g. Netlify) and the API elsewhere (e.g. Render), set `VITE_API_URL=https://your-api.example.com` in `client/.env` before building, and put the website domain in the server's `CLIENT_URL`.

**Changing the admin URL:** set `VITE_ADMIN_PATH=/Your-Secret-Path` in `client/.env` and rebuild.

## 8. Security notes

- Admin API routes are protected by JWT. The secret URL hides the panel, but the login is what actually protects it.
- Passwords are hashed with bcrypt. Login is limited to 10 attempts per 15 minutes, and form submissions to 30 per 15 minutes per IP.
- Uploads accept images only (JPG, PNG, WEBP, GIF, AVIF), up to 5 MB each by default (`MAX_UPLOAD_MB`). Replaced or deleted images are removed from disk.
- All form input is validated again on the server, with the same rules as the website.
