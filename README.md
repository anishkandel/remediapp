# ReMedi – Medication Reminder & Drug Safety (Frontend )

**Status:** Frontend complete in #mock mode (no server required).  
**Flip to live:** set `VITE_API_BASE_URL` to your backend URL and restart the dev server.

This app provides: user auth (mock), profile & password change, NZ phone normalization for SMS via SNS, medication CRUD operation, and a drug-interaction checker. Clean, responsive UI with toast notifications.

---
##  ##
## ##
---

##  Quick Start (Dev)

```bash
# install deps
npm install

# run dev (Vite)
npm run dev
# open the printed localhost URL

# build static site
npm run build

# preview production build locally
npm run preview

## Remedi Features

- Login / Signup (mock mode), Profile edit, Password change
- NZ phone normalization to for SMS
- Add / list / remove medications (frequency + times per day)
- Drug interaction checker (saved meds + manual input)
- Notification preferences: SMS / Email opt-in
- Mock API (localStorage) + Live API adapter ready
- Vite + React Router, Tailwind via CDN

---

## Tech Stack

- React 18 + Vite
- Context API for global state
- React Router
- Tailwind (CDN)
- localStorage (mock data)

