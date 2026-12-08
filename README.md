# SwiftParcel Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks · Set A · Roll number 24CS055

## 1. Project description

Customers can create an account, book a parcel, see its tracking ID and follow its status. They can cancel a parcel while it is booked. Agents sign in to a separate page and can update hubs and parcel status through the API. The project also shows how caching and background work affect response time.

## 2. Technologies used

| Technology | What it does |
| --- | --- |
| React and React Router | React builds the pages and parcel cards. React Router changes pages inside the app. |
| Vite | Starts the frontend during development and builds files for the browser. |
| Node.js and Express | Node runs JavaScript on the server. Express receives requests and sends responses. |
| MongoDB and Mongoose | MongoDB saves records. Mongoose defines their fields, validates them and runs queries. |
| bcrypt and jsonwebtoken | bcrypt hashes passwords and compares them during login. jsonwebtoken creates and checks signed one-hour login tokens. |
| node-cache and EventEmitter | node-cache keeps hub results in memory for 60 seconds. EventEmitter lets booking start a separate notification task. |
| dotenv and cors | dotenv loads private settings from a local file. cors lets the browser call the API on a different port. |

## 3. Project folder structure

```text
swiftparcel/
  README.md
  VIVA.md
  .gitignore
  backend/
    .env.example
    package.json
    package-lock.json
    server.js
    models.js
    routes.js
    seed.js
    middleware/
      requestLogger.js
      authGuard.js
      authorize.js
      validateParcel.js
      notFound.js
      errorHandler.js
    events/parcelEvents.js
    listeners/notificationListener.js
  frontend/
    .env.example
    package.json
    package-lock.json
    index.html
    src/
      main.jsx
      AuthContext.jsx
      api.js
      style.css
      pages/
        LoginPage.jsx
        BookParcelPage.jsx
        MyParcelsPage.jsx
        AgentPanel.jsx
      components/
        NavBar.jsx
        ProtectedRoute.jsx
        ParcelCard.jsx
```

| File or folder | Purpose |
| --- | --- |
| `README.md` | Setup, code flow, measurements and demo steps. |
| `VIVA.md` | Speaking notes, 15 practice questions and the exam verification checklist. |
| `.gitignore` | Excludes private environment files, installed packages and build output. |
| `backend/` and `frontend/` | Keep server code and browser code in separate folders. |
| Each `.env.example` | Template to copy into a private `.env` in the same folder. |
| Each `package.json` and `package-lock.json` | Commands and dependencies, with exact installed versions in the lockfile. |
| `backend/server.js` | Connects to MongoDB and starts Express. |
| `backend/models.js` | Defines the Customer, Hub and Parcel collections. |
| `backend/routes.js` | Implements the eight API endpoints and uses the hub cache. |
| `backend/seed.js` | Adds three starter hubs, including closed Surat Hub. |
| `backend/middleware/` | The six files log requests, check tokens and roles, validate bookings, handle unknown routes and format errors, respectively. |
| `backend/events/parcelEvents.js` | Creates and exports the shared parcel event object. |
| `backend/listeners/notificationListener.js` | Listens for bookings and simulates a two-second notification. |
| `frontend/index.html` | Provides the browser page and the element React fills. |
| `frontend/src/main.jsx` | Starts React and sets up each route. |
| `frontend/src/AuthContext.jsx` | Shares customer, token, role, login and logout across pages. |
| `frontend/src/api.js` | Sends requests to the URL in the frontend environment file. |
| `frontend/src/style.css` | Styles forms, cards, navigation and badges. |
| `frontend/src/pages/` | Holds the login and registration form, booking form, parcel list and agent placeholder. |
| `frontend/src/components/` | Holds the navigation bar, route guard and reusable parcel card. |

## 4. Installation steps

1. Install Node.js 22.12 or newer. Install MongoDB Community Server and MongoDB Compass. In the Windows installer, use **Install MongoD as a Service**. The installer starts the service. In Compass, connect to `mongodb://127.0.0.1:27017`. Install mongosh if you prefer to promote your demo agent from a terminal. [Vite requirements](https://vite.dev/guide/) · [MongoDB installation](https://www.mongodb.com/docs/manual/administration/install-community-windows/)
2. Open PowerShell in the project root. Run `node -v` and `npm.cmd -v` to confirm that Node and npm are ready. Both commands should print a version.
3. In that PowerShell, run the following commands one at a time. Wait for each command to finish.

   | Command | What it does |
   | --- | --- |
   | `cd backend` | Enters the existing backend folder. |
   | `npm.cmd ci` | Installs the backend packages from the lockfile. |
   | `Copy-Item .env.example .env` | Creates the private backend settings file. Run this on the first setup. |
   | `notepad .env` | Opens the settings file so you can fill in `JWT_SECRET`. Save and close it before continuing. |
   | `npm.cmd run seed` | Saves the three starter hubs to MongoDB. Continue after the hub message appears. |

   To generate a secret, run `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` in this terminal and paste the result after `JWT_SECRET=` in `backend/.env`. Leave `MONGO_URI` and `PORT` at their example values for the default local setup. For Atlas, use the Atlas URI with `swiftparcel` as the database name.
4. Open a second PowerShell in the project root. Run these commands one at a time. The example already points to the default backend port.

   | Command | What it does |
   | --- | --- |
   | `cd frontend` | Enters the existing frontend folder. |
   | `npm.cmd ci` | Installs React, React Router and Vite. |
   | `Copy-Item .env.example .env` | Creates the frontend settings file. Run this on the first setup. |

These project folders and source files already exist. If you change the backend port, update `VITE_API_URL` in `frontend/.env` and restart or rebuild Vite.

On the machine used for this verification, the temporary MongoDB instance uses port **27019**. The local `backend/.env` already points to it. In Compass, connect to `mongodb://127.0.0.1:27019/` and expand `swiftparcel`. The example settings still use MongoDB's usual port for a fresh installation.

## 5. How to run the project

1. Leave MongoDB running. In terminal 1, inside `backend`, run `npm.cmd start`. This runs `node server.js`. Wait for `MongoDB connected. API running at http://localhost:3000/api/v1`.
2. In terminal 2, inside `frontend`, run `npm.cmd run dev`. Wait for Vite to show its local URL, usually `http://localhost:5173`, and open it in Chrome.
3. Create a customer account from the login page. To prepare an agent, create a second account and log out. In Compass open `swiftparcel → Customer`, find the second account by email and edit only its `role` to `agent`. Log in again as that account so the server issues a new token with the agent role.
4. For production bundle evidence, run `npm.cmd run build` inside `frontend`, then `npm.cmd run preview`. Open the preview URL Vite prints, usually `http://localhost:4173`.

## 6. Application flow and expected output

1. Login sends the email and password to Express. The server finds the user in MongoDB, checks the password with bcrypt and returns a signed token and account details.
2. React stores the login in tab session storage and shares it through AuthContext. A customer opens **My parcels**, while an agent opens **Agent panel**.
3. **Book a parcel** loads hubs from the API. Select an open hub, type a destination and enter 2 kg. Select Express to see the live ₹135 estimate. Submit to see the new tracking ID.
4. **My parcels** loads your parcels from MongoDB through Express. Cards show destination, tracking ID, weight, service, charge and status. Use the filter to narrow the list. Cancel a booked parcel and watch its badge change to grey.
5. **Agent panel** loads a small JavaScript chunk when opened by an authenticated agent. The page shows the status-update placeholder required by Task 2. Use the agent API for actual status updates.
6. The backend logs a line such as `[POST] [/api/v1/parcels] [201] [8.21 ms]`. The notification prints `[NOTIFY] start` and finishes around two seconds later.

## 7. Code flow and important functions

1. **Browser entry.** `index.html` loads `main.jsx`. `createRoot()` mounts the app. `BrowserRouter` chooses a page and `ProtectedRoute` checks the token and agent role before rendering that page.
2. **Login state.** `AuthProvider` shares the login using a context. `login(data)` saves the returned account and token. `logout()` clears them. The guard sends a logged-out user to `/`.
3. **Making requests.** A page calls `api()`, which adds the Bearer header when a token is supplied. `useEffect()` starts the parcel request when the list opens. Its `finally` block clears the loading message. A 401 clears the session and the route guard redirects.
4. **React state and props.** The booking inputs call `set...` functions. React re-renders and recalculates `estimate` from weight and service. `ParcelCard` receives parcel data as props and passes its tracking ID to the parent's `cancelParcel()` callback. The parent replaces the one updated parcel using the PATCH response.
5. **Server entry.** `server.js` loads settings and models, registers the listener once, connects to MongoDB and starts Express. Requests pass through `requestLogger`, CORS, JSON parsing and routes. Unknown paths go to `notFound`. Thrown errors go to `errorHandler`.
6. **Checking permissions.** `authGuard` verifies the JWT and sets `req.user`. `authorize('agent')` checks the role. The cancel route compares the parcel's owner with `req.user.id`.
7. **Saving and reading.** `validateParcel` checks basic input before a database query. Mongoose verifies the full parcel. `populate()` replaces the origin hub ID in the customer list with the hub's name and city.
8. **Handling a booking event.** The server saves the parcel, emits `parcel-booked` and responds with 201. The listener uses a two-second timer and catches its own errors. Express can finish the response while the timer runs.

## 8. API endpoints

Use `http://localhost:3000/api/v1` as the base URL. In Postman choose **Authorization → Bearer Token** for protected requests and **Body → raw → JSON** for requests with a body.

| Method and path | Access | Result |
| --- | --- | --- |
| `POST /auth/register` | Public | Send `name`, `email`, `password` and optional `phone`. Returns 201 and account details. |
| `POST /auth/login` | Public | Send `email` and `password`. Returns 200 with `customer`, `token` and `role`. |
| `GET /hubs` | Public | Returns 200 with hubs and an `X-Cache` header. |
| `PATCH /hubs/:id` | Agent | Pass a hub's MongoDB ID. Returns the toggled hub and clears the cache. |
| `POST /parcels` | Customer | Send `originHubId`, `destinationCity`, numeric `weightKg` and `serviceType`. Returns 201 and the saved parcel. |
| `GET /parcels/my` | Customer | Returns 200 with your newest parcels first. |
| `PATCH /parcels/:id/cancel` | Owner | Pass a parcel ID or tracking ID. Returns the updated parcel. |
| `PATCH /parcels/:id/status` | Agent | Send e.g. `{"status":"in-transit"}`. Returns the updated parcel. |

Errors return `success: false` and a message. Common examples are 400 for invalid data, 401 for an invalid token, 403 for a forbidden role or owner, 404 for a missing record or route and 409 for a duplicate email. Unexpected server errors return 500.

**Richardson Maturity Model, level 2.** The API has resource URLs such as `/hubs` and `/parcels` and uses HTTP methods and status codes to express operations and outcomes.

The client uses the documented routes. Responses contain no hypermedia links for choosing the next action.

## 9. Database flow

1. **Insert.** The Customer collection keeps the email and bcrypt hash. The Hub collection stores hub details. The Parcel collection stores customer and hub references, the tracking ID, service, charge and status. Each collection has created and updated timestamps.
2. **Retrieve.** The booking route checks that the selected hub is operational. The list query looks up parcels by customer ID. Its compound index supports the customer filter and newest-first sort.
3. **Update.** An agent toggles a hub or moves a parcel forward one step. Cancellation changes the status to `cancelled` only if the same parcel is still `booked`.
4. **Delete.** This practical keeps cancelled parcel records for tracking history.

## 10. Measurements and scaling

### Task 2 — production JavaScript bundle

Recorded with `npm.cmd run build` in the same frontend, first using a normal import and then using `React.lazy()`.

| Build | Main JS | Main JS gzip | AgentPanel chunk |
| --- | ---: | ---: | ---: |
| Before lazy loading | 269.59 kB | 85.48 kB | Included in main JS |
| After lazy loading | 270.59 kB | 85.99 kB | 0.24 kB |

The main file grew by 1.00 kB in this build. Vite's split adds loading code, and the panel is very small. The build still produces a separate file that the browser requests on the agent route.

### Task 5 — hub cache timing

Recorded in the Postman desktop client. Each pair started with an empty or invalidated cache. The second GET came within the 60-second TTL.

| GET sample | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 42 | 16 |
| 2 | 23 | 8 |
| 3 | 13 | 10 |
| Average | 26.00 | 11.33 |

The average HIT was 14.67 ms faster in this local test because it reused the hub list from memory.

### Task 5 — three backend instances

- Each instance has its own node-cache, so invalidating one copy can leave stale hubs on the other two.
- Replace it with a shared Redis cache and delete the shared hub key after updates.
- An EventEmitter runs only within its own process, and a restart can lose pending notifications.
- Send jobs to a durable shared queue such as RabbitMQ and let workers handle them. Any API instance can then serve a request using shared state.

## 11. Practical demonstration

1. Open the login page. Try `/book` while signed out to show the redirect. Sign in as a customer.
2. Book 2 kg Express from Anand and point to ₹135 and the returned tracking ID.
3. Open **My parcels**, show the status filter and cancel one booked parcel.
4. In Postman, log in as the customer and book another parcel. Capture the 201 response. Repeat with weight 31 to capture the Mongoose 400 response.
5. In Postman, log in as the agent. PATCH the new parcel to `in-transit`, then try jumping to `delivered` and show the 400.
6. PATCH a hub with the agent token. Send two consecutive GET requests to show MISS, then HIT. Restore the hub with another PATCH.
7. Show the build output. In the production preview open Chrome DevTools → **Network**, turn on **Disable cache**, select **Slow 3G** (called **3G** in current Chrome), filter requests by `AgentPanel` and log in as the agent. Capture the chunk row once the page opens. [Chrome DevTools network throttling](https://developer.chrome.com/docs/devtools/device-mode/override-user-agent) · [Chromium's 3G profile](https://chromium.googlesource.com/devtools/devtools-frontend/+/HEAD/front_end/core/sdk/NetworkManager.ts)
8. Show the backend console after booking. Point to the 201 request line above `[NOTIFY] done`. Open `swiftparcel → Parcel` in Compass and find the record using its tracking ID.
9. Keep `backend/.env` private. Submit the repository URL, the final commit SHA and the completed Set A PDF through the faculty form.
