# 💎 Mayna Diamonds — Feedback Collection Form (Offline Excel Edition)

A modern, elegant feedback collection form for **Mayna Diamonds**, a premium jewelry store in Salem, Tamil Nadu.

Built with **Next.js 15** (App Router), **Tailwind CSS v4**, and a **local Excel file** as the database — no Google account, no internet connection, and no third-party service required.

---

## 🏗️ Architecture

```
Browser (Customer)
    │
    ▼
┌──────────────────────┐
│   Next.js Frontend   │
│   /api/feedback      │  ← Next.js API route
└──────────┬───────────┘
           │  appendFeedback()
           ▼
┌──────────────────────┐
│   exceljs library     │
└──────────┬───────────┘
           │  reads/writes
           ▼
┌──────────────────────┐
│  data/feedback.xlsx    │  ← Your "database" — a real Excel file on disk
└──────────────────────┘
```

- The **frontend** only talks to `/api/feedback`.
- The **API route** validates the input and calls a small helper (`src/lib/excel.ts`).
- That helper opens (or creates) `data/feedback.xlsx` with the `exceljs` library, appends one row per submission, and saves the file back to disk.
- You can open `data/feedback.xlsx` directly in Excel, LibreOffice Calc, or Google Sheets (by importing it) at any time — it's a normal `.xlsx` file.

**Nothing leaves your machine.** There's no API key, no OAuth flow, no external URL to configure.

---

## ⚠️ Important: where this can run

Because the "database" is a file sitting on disk, this app needs a server with a **persistent filesystem**:

| Environment | Works? |
|---|---|
| Your laptop / desktop (`npm run dev` or `npm run start`) | ✅ Yes |
| A VPS or your own server (DigitalOcean, a shop PC, etc.) | ✅ Yes |
| Docker container with a mounted volume for `/data` | ✅ Yes |
| Vercel / Netlify / other **serverless** hosting | ❌ No — serverless functions reset their filesystem on every request, so writes would be silently lost |

If you eventually want to deploy to Vercel, you'd need to point `src/lib/excel.ts` at a real database or persistent storage instead. For a single shop capturing walk-in feedback, running it locally on a shop computer or a small always-on server is usually the simplest fit.

---

## 📋 Setup Guide

### Step 1: Install dependencies

```bash
npm install
```

This installs Next.js, Tailwind, and `exceljs` (the library that reads/writes the spreadsheet).

### Step 2: Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the form.

There is nothing else to configure — no `.env` file, no script URL, no deployment step needed to start collecting feedback locally.

### Step 3 (optional): Run it as a permanent local app

For everyday shop use, build once and keep it running:

```bash
npm run build
npm run start
```

This starts a persistent Node.js server (instead of the dev server) that keeps `data/feedback.xlsx` on disk between restarts. You could leave this running on a dedicated PC at the store, or set it up as a background service (e.g. with `pm2`) so it survives reboots.

---

## 🎨 Features

- ✅ Responsive, mobile-first design with a custom jewelry-store visual identity (deep onyx background, gold accents, diamond-cut rating control)
- ✅ Client-side and server-side form validation
- ✅ Loading spinner on submit and a success confirmation screen
- ✅ Local Excel file as a simple, free, offline database
- ✅ Automatically creates the spreadsheet and header row on first submission
- ✅ Built-in export: visit `/api/feedback` in a browser to download the current `feedback.xlsx`

---

## 📁 Project Structure

```
mayna-feedback-offline/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── feedback/
│   │   │       └── route.ts        # Validates input, writes to Excel, serves export
│   │   ├── globals.css             # Tailwind + brand styles
│   │   ├── layout.tsx              # Root layout with fonts & SEO
│   │   └── page.tsx                # Feedback form UI
│   └── lib/
│       └── excel.ts                # Reads/writes data/feedback.xlsx via exceljs
├── data/
│   └── feedback.xlsx               # Created automatically on first submission
├── package.json
├── tailwind.config / postcss.config
└── README.md
```

---

## 📊 Viewing & backing up your data

- **Open directly:** `data/feedback.xlsx` is a normal Excel file — double-click it any time (close it in Excel before submitting a new entry, since most spreadsheet apps lock the file while it's open for editing).
- **Download via the app:** visit `http://localhost:3000/api/feedback` in your browser to download a copy.
- **Back it up:** since it's just a file, back it up the same way you would any document — copy it to a USB drive, cloud storage folder, etc. on whatever schedule makes sense for the shop.

Each row records: **Timestamp, Rating (1–5), Name, Phone, Staff Experience, Comments.**

---

## 🔧 Troubleshooting

| Issue | Solution |
|---|---|
| Form submits but nothing changes in `feedback.xlsx` | Make sure the file isn't open in Excel (some spreadsheet apps lock files while open), then try again |
| "Server configuration error" | Check the terminal running `npm run dev` for the underlying error — usually a file permissions issue in the `data/` folder |
| Ratings or category won't save | Make sure a rating (1–5 diamonds) and a category are selected — both are required fields |
| Data disappeared after deploying online | You likely deployed to a serverless host (see the note above) — run it on a machine with persistent storage instead |

---

## 📄 License

Private — Mayna Diamonds © 2026
