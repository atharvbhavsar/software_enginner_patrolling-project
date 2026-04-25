# PIRS Backend (Patrol and Incident Reporting System)

## Purpose
A complete, robust, full-featured Express.js & Node.js backend to power the Security Guard Patrol and Incident Reporting System with real-time tracking, reporting, and administration logic.

## Technology Stack
- **Node.js**: Asynchronous event-driven runtime environment
- **Express.js**: Web backend framework handling REST API requests
- **MongoDB**: NoSQL Document Database used for dynamic and flexible schemas
- **Socket.io**: Enabling persistent and dynamic duplex websocket events for real-time app interactions
- **JWT & bcryptjs**: State-of-the-art token security and salted password authentication

## Usage

1. Create a MongoDB cluster and swap out the string in `.env`.
2. Run database models and initialize the system.
3. Install missing dependencies if needed node module tree is bare. `npm install`
4. Start via Nodemon (`npm run dev`) or standard node locally (`npm start`).

```bash
npm install
npm run dev
```

## Features Complete
- Complex JWT roles architecture mapping to `auth` & `authorize` controller wrapper middleware.
- Exceptionally detailed Error Handling abstraction mapping API endpoints safely preventing 500 stacks exposing system config context.
- Full `Location.js` and websocket broadcasting ensuring instant live-coordinate pushing to the supervisor room.
- Panic button alert framework triggering the highest stack websocket events for emergency management response capabilities.
