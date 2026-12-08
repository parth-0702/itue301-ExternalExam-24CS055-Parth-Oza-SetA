# SwiftParcel Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks, Set A, roll number 24CS055

SwiftParcel's Express API uses MongoDB for customer accounts, hubs and parcels. The React app lets customers book and track parcels and loads the agent panel on demand.

## Run the backend

1. Use Node.js 22.12 or newer and start MongoDB.
2. Open PowerShell in the backend folder and run npm.cmd ci.
3. Copy .env.example to .env. Set MONGO_URI for your MongoDB database and enter a private JWT_SECRET. Keep .env out of Git.
4. Run npm.cmd run seed to add starter hubs, then npm.cmd start to start Express.
5. Open http://localhost:3000/api/v1/hubs to confirm the API can read the database.

## API

All routes use the /api/v1 prefix. Protected calls use a Bearer token from POST /auth/login.

| Method and path | Purpose |
| --- | --- |
| POST /auth/register | Register a customer. |
| POST /auth/login | Sign in and issue a one-hour JWT. |
| GET /hubs | List hubs with a 60-second cache. |
| PATCH /hubs/:id | Let an agent toggle a hub and clear the cache. |
| POST /parcels | Book a parcel, calculate the charge and start a simulated notification. |
| GET /parcels/my | List the customer's own parcels. |
| PATCH /parcels/:id/cancel | Let the owner cancel a booked parcel. |
| PATCH /parcels/:id/status | Let an agent advance the parcel by one status. |

To test agent routes, register a separate account, set its role to agent in the Customer collection, then sign in again.

## Run the frontend

1. Start MongoDB and the backend first. Open a second PowerShell window in the frontend folder.
2. Run `npm.cmd ci`, then `Copy-Item .env.example .env` for a fresh setup. Update `VITE_API_URL` in the frontend `.env` if the backend uses a different port.
3. Run `npm.cmd run dev` and open the local URL Vite prints.
4. Register or sign in as a customer. Book a parcel, open **My parcels**, change the status filter, and cancel a booked parcel. Sign in using an agent account to open the agent panel.

Run `npm.cmd run build` in frontend to build for production. The output includes a separate AgentPanel JavaScript chunk.
