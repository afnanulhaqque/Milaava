# Milaava Invites

a website who provide a service of - Digital Wedding cards that scroll and having all the detail of the events - like mehndi function on X/X/20XX date at xyz location with a direct add event details to calender and a google maps location.

Main Categories and Subcategories:
1. Wedding - Engagement, Mayun, Mehndi, Baraat, Rukhsati, Walima
2. Religious - Nikkah, Aqiqah, Milad, Quran Khwani, Eid
3. Birthday - Kids, Adults, Milestone
4. Family - Reunion, Dinner, Get Together
5. Anniversary - Wedding, Silver Jubilee, Golden Jubilee
6. Baby - Baby Shower, Gender Reveal, Welcome Baby
7. Graduation - School, University, Convocation
8. House Events - Housewarming, New Home
9. Parties - Bridal Shower, Farewell, Theme Party
10. Other - Custom Occasions

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://moments-in-motion-invites.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c30f5c79-5850-40dd-af1c-50ea5b3a3f71).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Technology stack

- **Frontend:** React, TanStack Start, and Tailwind CSS
- **Backend:** Python FastAPI
- **Database, authentication, and image storage:** Supabase (PostgreSQL, Auth, and Storage)
- **Payments:** Local payment gateway (integration deferred)

## Development

The frontend requires Node.js and npm. The API requires Python 3.11 or later.

1. Copy `.env.example` to `.env` and set the Supabase project URL and publishable
   (anon) key.
2. Install and start the frontend:

   ```sh
   npm install
   npm run dev
   ```

3. In a separate terminal, install and start the API:

   ```powershell
   py -m venv backend\.venv
   backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
   Copy-Item backend\.env.example backend\.env
   backend\.venv\Scripts\python -m uvicorn app.main:app --app-dir backend --env-file backend\.env --reload
   ```

   The API health check is available at `http://127.0.0.1:8000/api/health`.

For Vercel Services, run `vercel dev` from the repository root. It starts the
frontend and FastAPI service together and exposes the API at `/api/*` through
the shared project domain.

The Supabase browser client is initialized only when its public environment
variables are present. Never put a Supabase service-role key in the frontend.
Create the `invitation-images` Storage bucket and configure its access policies
in Supabase before enabling customer uploads. Payment integration is deferred
until a provider is selected; credentials must be stored in `backend/.env`,
never in source control or browser variables.

### Event pages and RSVPs

Apply the SQL migrations in `supabase/migrations` in filename order to the
Supabase project after setting the frontend's `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`. Signed-in customers can create events and review their
RSVP list; guests can open public event links and submit responses without an
account. RSVP capacity is checked in a database transaction. If Supabase is not
configured, event setup and RSVPs run as a browser-local preview and links will
not work on other devices.

The core platform migration adds account profiles, categories, normalized event
functions, packages and purchase history, invitations, guests and RSVPs,
co-organizers, polls, albums and media, group orders, QR tokens, check-ins,
notifications, and activity history. It is additive: existing event-page columns
and RPCs remain in place. In particular, the current app continues to use the
legacy `events.functions` JSON data and `event_rsvps` table; the new
`event_functions`, `guests`, and `rsvps` tables are separate and are not
automatically synchronized with those legacy fields. Payment writes and
guest-facing access to the new normalized tables are intentionally not exposed
to browser clients yet.
