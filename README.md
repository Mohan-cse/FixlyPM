# FixlyPM — On-Demand Home Services Booking Platform

**Tagline:** *Your Home. Our Priority.*

FixlyPM is a modern, responsive React + Vite + Tailwind CSS frontend platform that connects households with nearby home service professionals across 10 service categories (Electrician, Plumber, Carpenter, AC Repair, Cleaning, Painting, Appliance Repair, Pest Control, RO Water Purifier, and Home Maintenance).

> **Frontend Demo Notice:** This version uses React Context + browser `localStorage` for demonstration persistence and sample data. Live GPS tracking, payment gateways, real worker verification, and cross-device sync require a backend integration (such as Supabase).

## Features

- **Public Website (`/`)**: Responsive navbar, hero service/location search, 8 popular service cards, 4-step workflow, value propositions, worker onboarding CTA, sample testimonials, and info pages (`/about`, `/contact`, `/privacy`, `/terms`).
- **Customer Portal (`/customer/*`)**: Demo authentication & registration, dashboard overview, 10-category service browser, worker search/filtering/sorting, worker profile view, 7-step booking wizard, simulated status tracking timeline, booking management tabs, notifications, profile editor, and completed-booking reviews.
- **Worker Portal (`/worker/*`)**: Separate dark-navy dispatch UI, online/offline availability toggle, single-claim request accept/reject queue, strict stepwise job status progression (`Accepted` → `Worker On The Way` → `Worker Arrived` → `Service In Progress` → `Completed`), demo earnings overview, and editable professional profile.
- **Demo Admin Console (`/admin/*`)**: Overview KPIs, bookings/workers/customers tables, worker availability/badge toggles, and service category management.

## Tech Stack

- React 18 + Vite
- Tailwind CSS
- React Router DOM
- Lucide React
- Framer Motion
- React Context API + `localStorage`

## Run Locally

```bash
npm install
npm run dev
```

Build & lint:

```bash
npm run lint
npm run build
```
