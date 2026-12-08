# SwiftParcel viva and verification

## Introduction to say aloud

I built SwiftParcel, a system for booking and tracking parcels. A customer can sign in, see the estimated charge and book a parcel. The app shows the tracking ID and current status, and the customer can cancel a parcel while it is booked. Agents can move parcels through delivery stages using protected API calls. I used caching for hub lists and a background event to simulate a notification after booking.

## Explain the flow

1. React stores the values I type in the form. When I change the weight or service, it calculates the estimate again.
2. The browser sends the form and my JWT to Express. Express checks the token, role and input.
3. Express checks the origin hub in MongoDB, calculates the final price and saves a parcel. It returns the new tracking ID.
4. Express emits a booking event. The notification listener starts a two-second timer while Express returns 201 to the browser.
5. The list page reads my parcels from Express. It filters them in React and renders a ParcelCard for each visible parcel.
6. When I click Cancel, the card passes its tracking ID to the parent. The parent calls the API and replaces that record with the updated one.

React builds the screens, React Router switches between them and Vite builds the JavaScript. Express handles requests. Mongoose checks fields and saves them in MongoDB. bcrypt hashes passwords, JWT represents the signed login, node-cache keeps hub data temporarily and EventEmitter starts background work.

## Likely viva questions

| Question | Short answer |
| --- | --- |
| **1. Why is the price calculated in two places?** | React shows a preview. Express recalculates the charge because a client could send any price. |
| 2. What is a controlled input? | Its displayed value comes from React state. Typing updates that state. |
| 3. How does a ParcelCard cancel a parcel? | It calls the parent callback with its tracking ID. The parent sends PATCH and updates the matching card. |
| **4. What happens when the token expires?** | Express returns 401. The list page calls logout. ProtectedRoute sends the user to the login page. |
| 5. What does bcrypt do? | It hashes the password when the user registers and compares a login password to the stored hash. |
| **6. How are authentication and authorization different?** | Authentication checks whether the token is valid. Authorization checks whether that user can perform the action. |
| 7. How does the app stop a customer becoming an agent? | Registration always assigns customer. An agent is promoted directly in MongoDB for the demo. |
| 8. Why is the parcel index useful? | It helps MongoDB find parcels for one customer and sort them by newest first. |
| 9. What does populate do? | It reads the linked Hub and includes its name and city in the parcel response. |
| **10. Can an agent jump from booked to delivered?** | No. The new status must be exactly one step ahead in the status array. The update also checks the current status in MongoDB. |
| **11. When is the AgentPanel downloaded?** | React.lazy starts its import when a permitted agent opens that route. Suspense displays the loading message during the download. |
| **12. What are a cache HIT and MISS?** | HIT reads the hub list from memory. MISS reads MongoDB and puts the result in the cache for 60 seconds. |
| 13. Why clear the cache after a hub update? | Otherwise the next request could get the old hub data for up to 60 seconds. |
| **14. Does the API wait two seconds before replying?** | No. The listener waits on a timer. The booking route sends 201 immediately after saving and starting the event. |
| 15. How would three backend instances share the work? | Use Redis for the shared hub cache and a durable queue with workers for notifications. |

## Demonstration order

1. Try /book while signed out, then sign in as a customer.
2. Book 2 kg Express for Ahmedabad. Show the ₹135 estimate and the returned tracking ID.
3. Open **My parcels**. Change the status filter and cancel one booked parcel.
4. In Postman show a valid booking with 201 and a 31 kg booking with 400.
5. As an agent in Postman, advance another parcel one step. Try a skipped step and show the 400.
6. Toggle a hub as the agent and make two GET requests. Show MISS, then HIT.
7. Show the AgentPanel chunk in the build output and in the browser Network tab. Open the agent page as a customer to demonstrate the redirect.
8. Show a 201 console entry before the matching notification finishes. Open the saved record in Compass.

## Requirement verification

| Task | Requirement | Where | How to check | Status |
| --- | --- | --- | --- | --- |
| 1 | Vite, four required pages, reusable components | frontend/src/pages and components | Open each route as the right account. | Implemented and run |
| 1 | Link navigation, AuthContext and protected routes | main.jsx, AuthContext.jsx, NavBar.jsx, ProtectedRoute.jsx | Open /book signed out and /agent as a customer. | Verified |
| 1 | Six parcel props, coloured pills, express tag and booked-only cancel callback | ParcelCard.jsx | View an express booking, a delivered card and a cancelled card. | Verified |
| 1 | Controlled booking fields and render-time charge | BookParcelPage.jsx | Set 2 kg Express and see ₹135 before submission. | Verified |
| 2 | Configured API URL, Bearer request, loading/error states and 401 logout | api.js, MyParcelsPage.jsx | Open the list, use an expired token, or disconnect the API to see the load error. | Verified |
| 2 | Filter locally, book with POST, cancel with PATCH and update one card | BookParcelPage.jsx, MyParcelsPage.jsx | Check Network when filtering and cancelling. Verify the tracking ID appears on booking. | Verified |
| 2 | Agent-only lazy route and Suspense fallback | main.jsx, AgentPanel.jsx | Verify the chunk is only fetched on agent access and throttle to see the fallback. | Verified chunk request |
| 2 | Compare eager and lazy builds | README and report | Read both main JS sizes and the separate chunk size. | Measured |
| 3 | Eight REST endpoints, JWT, hashing and safe account data | routes.js, API table in README | Compare login, register, hub and parcel results. | Verified |
| 3 | Global logger, token check, role check, pre-query validation and JSON errors | backend/middleware, server.js | Try missing/expired tokens, wrong role, invalid data and unknown path. | Verified |
| 3 | Richardson level | README | Explain resource paths, HTTP methods, status codes and hypermedia. | Documented |
| 4 | Exact collections, timestamps, constraints, index and three hubs | models.js, seed.js | Inspect collections and indexes in Compass. | Verified schemas and seeding |
| 4 | Operational origin, server charge, unique tracking ID and 201 response | Booking route in routes.js | Try closed and unknown hubs, then book 2 kg Express with a false client charge. | Verified |
| 4 | Owner-only booked cancellation and forward-only status moves | Parcel PATCH routes in routes.js | Attempt cancellation as a different customer, skip a status, then progress in order. | Verified |
| 4 | Own parcels sorted and populated, database errors mapped | List route and errorHandler.js | Check newest-first result and hub fields. Test 31 kg, duplicate email and malformed ID. | Verified |
| 5 | 60-second hub cache, HIT/MISS and invalidation | Hub routes in routes.js | Read twice, toggle with an agent, then verify a fresh MISS after the cache expires. | Verified |
| 5 | Three MISS and HIT timings, averages and interpretation | README | Compare the three pairs and averages. | Measured |
| 5 | Shared EventEmitter, two-second simulation, response before completion, scaling | Event and listener files, README and report | Compare the booking and notification lines for one tracking ID. | Verified and documented |
| Evidence | Parcel cards, lazy build and network, Postman booking, validation and cache headers, console log and saved database record | 24CS055_SetA_Report.pdf | Review the five report pages. | Captured |
| Submission | README, environment examples, GitHub publication, SHA, report and form | Project root, frontend, backend | Review the files. The paper requires submission through the faculty form. | Local files prepared, publication and submission pending |
