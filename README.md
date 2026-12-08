# The Royal Victory — Phase 1

React (Vite) frontend + Node.js (Express) backend for a direct selling education, training, and community website.

**Live routes**

- `/` Home
- `/about` About Us
- `/business-opportunity` Business Opportunity
- `/products-wellness` Products & Wellness
- `/learning-development` Learning & Development
- `/success-recognition` Success & Recognition
- `/events-media` Events & Media
- `/resources` Resources
- `/contact` Contact Us

Events & Media and Resources currently use local placeholder data arrays and can be connected to a CMS/API later.

## Design notes

- Colour system follows the provided brand emblem: deep navy (`#0B1D3A`) and metallic gold (`#D4AF37`).
- An original SVG logo (growth / connection mark + wordmark) is used in the header, footer, and favicon.
- The circular emblem image is stored at `frontend/public/brand-emblem.jpg` for hero/about use.

## Prerequisites

- Node.js 20+ and npm
- macOS / Linux / Windows

## Setup

```bash
# From the project root
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
npm install   # installs concurrently for the root "dev" script
```

### Environment variables

**Backend** — copy `backend/.env.example` to `backend/.env`:

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | API port | `4000` |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `DATABASE_PATH` | SQLite file path | `./data/contact_submissions.db` |

**Frontend** — copy `frontend/.env.example` to `frontend/.env.local`:

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | API base URL for the contact form | `http://localhost:4000` |

Do not commit real `.env` / `.env.local` files.

## Run locally

From the project root:

```bash
npm run dev
```

This starts:

- API → [http://localhost:4000](http://localhost:4000)
- Website → [http://localhost:5173](http://localhost:5173)

Or run them separately:

```bash
npm run dev:backend
npm run dev:frontend
```

Health check: [http://localhost:4000/api/health](http://localhost:4000/api/health)

## Where to edit brand content

| What | File |
| --- | --- |
| Brand name, tagline, contact, social, leadership | `frontend/src/content/brand.js` |
| Annotated sample of the brand config | `content/brand.config.example.js` |
| Home page copy & latest updates array | `frontend/src/content/home.js` |
| About page sections | `frontend/src/content/about.js` |
| Business Opportunity | `frontend/src/content/business.js` |
| Products & Wellness | `frontend/src/content/products.js` |
| Learning & Development | `frontend/src/content/learning.js` |
| Success & Recognition | `frontend/src/content/success.js` |
| Events & Media | `frontend/src/content/events.js` |
| Resources | `frontend/src/content/resources.js` |
| Contact pathways & form labels | `frontend/src/content/contact.js` |
| Full navigation | `frontend/src/content/navigation.js` |
| Brand logo | `frontend/public/logo.png` |
| Favicon | `frontend/public/favicon.png` |

Contact details on the Contact page appear **only when configured** in `brand.js`. Empty values stay hidden.

## Contact form

- Client-side validation in `frontend/src/pages/ContactPage.jsx`
- Server-side validation with Zod in `backend/src/middleware/validateContact.js`
- Submissions saved to SQLite via `POST /api/contact`
- Duplicate similar messages within 10 minutes are rejected (409)
- After a successful submit, the form locks to prevent accidental double sends

## Production build (frontend)

```bash
npm run build
```

Serve `frontend/dist` with any static host. Point `VITE_API_BASE_URL` at your deployed API before building.

## Information still needed before launch

See `BEFORE_LAUNCH.md`.
