# iFeel Portal

Teacher observation, training, attendance and HR records for iFeel (15 campuses), split into **modules** so each group of staff only gets the screens they need.

| Module (address) | Who | What they can do |
|---|---|---|
| `/admin/` | Program officer, system admins | Everything |
| `/observation/` | Coaches, academic team | Observations, coaching plans, coordinator tracker, teacher and campus dashboards. **No** biodata, HR notes, attendance or training |
| `/attendance/` | Campus coordinators | Daily attendance, open days, monthly and yearly summaries. **Nothing else** |
| `/training/` | Training team | Create, edit and delete trainings; enrol teachers together |
| `/hr/` | HR, admin officer, school directors | Teacher directory, biodata, conduct and remarks, attendance and training history, PDF report |
| `/leadership/` | Directors, management | Network and campus dashboards, rubric (read only) |

## Current status (please read)

* The modules **separate the screens**. Each module page contains only its own screens.
* Data is still stored **in each person's own browser** (localStorage). Two people do not yet see the same data.
* A module address by itself is **not security**. Real protection comes from two things, both in the plan below:
  1. **Cloudflare Access** on each module address (who may open the page), and
  2. **the API** in front of the D1 database (who may read or write which data). This is the next phase.

## Project layout

```
modules.config.json      which screens each module contains
build.mjs                builds public/<module>/index.html (no dependencies)
src/partials/            the shared page, navigation and screens
src/js/app.js            shared application code (scoring, observations, training...)
src/js/extras.js         attendance, open days, HR notes, report helpers
src/css/app.css
public/                  the built site (committed, so Cloudflare needs no build step)
db/schema.sql            Cloudflare D1 database (tables, checks, campuses, first coach)
```

After editing anything in `src/` or `modules.config.json`, run `node build.mjs` and commit the updated `public/`.

## Run it on your computer

```
node build.mjs
npx serve public      # then open http://localhost:3000/
```

## Put it on GitHub

```
git init
git add .
git commit -m "iFeel portal: modules"
git branch -M main
git remote add origin https://github.com/<your-org>/ifeel-portal.git
git push -u origin main
```
Make the repository **private**. It contains the Dhallah baseline data and staff names.

## Deploy on Cloudflare Pages

1. Cloudflare dashboard > **Workers & Pages** > **Create** > **Pages** > **Connect to Git** > choose the repository.
2. Framework preset: **None**. Build command: *(leave empty)*, or `npm run build`. Build output directory: `public`.
3. Save and deploy. Every push to `main` redeploys.

## Limit who can open each module (Cloudflare Zero Trust > Access)

Create one **Self-hosted application** per module address, for example:

| Application | Path | Allow (policy) |
|---|---|---|
| iFeel Admin | `<your-domain>/admin*` | Program office emails |
| iFeel Observation | `<your-domain>/observation*` | Coaches and academic team emails |
| iFeel Attendance | `<your-domain>/attendance*` | Campus coordinator emails |
| iFeel Training | `<your-domain>/training*` | Training team emails |
| iFeel HR | `<your-domain>/hr*` | HR, admin officer, school director emails |
| iFeel Leadership | `<your-domain>/leadership*` | Directors and management emails |

Use the **One-time PIN** login so people sign in with their work email, no passwords to manage. Also protect `/assets/*` with a policy that allows everyone above (or `/*` with a "any listed person" policy) so scripts still load.

## Create the database (Cloudflare D1)

```
npm i -g wrangler
wrangler login
wrangler d1 create ifeel-portal
wrangler d1 execute ifeel-portal --remote --file=db/schema.sql
```
The schema adds the 15 campuses and the first coach (Umair Abdullah). Sensitive data is kept in separate tables (`teacher_bio`, `hr_notes`) so only HR can be given access to them.

## Next phase: connect the modules to the database

Add an API (Cloudflare Pages Functions in `functions/api/`) that:

1. reads the signed-in email from Cloudflare Access (`Cf-Access-Jwt-Assertion`) and looks it up in the `users` table to get the **role**;
2. checks every request against the table below, and for campus coordinators restricts every query to **their campus**;
3. replaces the browser storage in the modules with calls to the API.

| Role | Reads | Writes |
|---|---|---|
| `program_office` | everything | everything |
| `coach` | teachers (no biodata), observations, plans, coordinator observations | observations, plans, coordinator observations |
| `campus_coordinator` | own-campus teachers (names) and own-campus attendance | own-campus attendance and open days |
| `training` | teachers (names), workshops, enrolments | workshops, enrolments |
| `hr` | teachers, biodata, HR notes, attendance, training, observations (for the report) | teachers, biodata, HR notes |
| `leadership` | dashboards (totals and scores, no biodata or HR) | nothing |

Until that API exists, treat the portal as a working prototype and do not rely on it to keep records private.
