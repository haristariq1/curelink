# CureLink

**Smart Clinic Appointment & Patient Care Platform.** Patients book online and follow the
queue live, doctors run their day and write prescriptions, and admins manage the clinic.

Built with React, Tailwind CSS, Express, MongoDB and Socket.IO.

## Run it on your computer

You need Node.js 22 or newer and MongoDB running locally.

1. `npm install`
2. Copy `server/.env.example` to `server/.env` and set `JWT_SECRET`
3. `npm run seed` adds demo data (only if the database is empty)
4. `npm run dev`, then open http://localhost:5173

| Demo account | Email |
| --- | --- |
| Patient | `patient@curelink.test` |
| Doctor | `doctor@curelink.test` |
| Admin | `admin@curelink.test` |

The password for all of them is `Demo@1234`.

Until you add SMTP and Twilio details to `server/.env`, emails and SMS are printed in the terminal.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the API (port 4000) and the website (port 5173) |
| `npm test` | Runs the API tests in temporary databases |
| `npm run build` | Builds the website into `client/dist` |
| `npm run create-admin -w server` | Creates a real admin from the `ADMIN_...` values in `server/.env` |

## Folder structure

```
server/
  src/
    config/        Settings, database connection, fixed values
    models/        What is stored in MongoDB
    validators/    What a request may contain
    middleware/    Login check, role check, errors, rate limit
    routes/        Which address calls which controller
    controllers/   Reads the request, sends the answer
    services/      The clinic's rules: slots, queue, appointments, notifications
    sockets/       Live queue updates
    jobs/          Reminders, every 5 minutes
    scripts/       Demo data and first admin
    utils/         Small helpers
  tests/           booking, queue and access tests

client/
  src/
    api/           Every call to the server
    components/
      ui/          Building blocks: Button, Input, Modal, Card...
      layout/      Header, footer, menu
      appointments/ doctors/ records/ queue/ reports/
    hooks/         useFetch, useAction, useForm, useQueueUpdates
    context/       Logged-in user, pop-up messages
    pages/         One file per screen, grouped by who uses it
    routes/        Page list and role guards
    utils/         Dates, text, fixed values
```

A request travels one way: **route → validator → controller → service → model**.

## Good to know

- **No double booking.** A unique index in MongoDB refuses a second booking of a slot, even when
  two people press the button together.
- **Dates and times** are stored as clinic time (`CLINIC_TIMEZONE`), such as `2026-01-31` and `09:20`.
- **Removing a doctor** hides them. Old prescriptions stay complete, and the doctor can be restored.
- **Colours** are all defined at the top of `client/src/index.css`.

## Light on energy and data

- Pages, the live connection and the SMS library load only when needed.
- System fonts, no large images, and compressed responses.
- The server pushes queue changes, so browsers do not keep asking. Hidden tabs stop refreshing.
- Dark mode follows the device.
- Digital prescriptions replace paper.

## Put it online

1. **MongoDB Atlas**: create a database and copy its connection string.
2. **Render**: create a Blueprint from this repository. It reads `render.yaml`. Fill in the values it asks for.
3. **Vercel**: import the repository with `client` as the root directory. Set `VITE_API_URL` to the Render address.
4. Set `CLIENT_URL` on Render to the Vercel address.
5. Create the first admin: put the Atlas connection string and `ADMIN_...` values in `server/.env` on your
   computer, run `npm run create-admin -w server`, then remove them.

Render's free plan sleeps when nobody visits, and reminders are not sent while it sleeps. Use a paid instance
for a real clinic.
# CureLink-
