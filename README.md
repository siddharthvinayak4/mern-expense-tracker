# Personal Expense Tracker

## Project Overview & Features
A full‑stack MERN application that lets users record, categorize, and visualize personal expenses. Key features include:

- **CRUD** operations for expense entries (Create, Read, Update, Delete)  
- **Date‑range** and **category** filtering to view expenses over custom periods or by type  
- **Summary** endpoint that returns total spend, net balance, and category‑wise breakdown  
- **Responsive UI** built with React + Vite, providing an intuitive dashboard and detailed expense lists  
- **Secure** data storage via MongoDB Atlas (cloud) with a Node.js/Express backend API  

## Tech Stack
| Layer        | Technology                              |
|--------------|----------------------------------------|
| **Database**| MongoDB Atlas (cloud)                  |
| **Backend** | Node.js, Express.js, JavaScript (CommonJS) |
| **Frontend**| React, Vite, JavaScript (ESM)          |
| **Tools**   | npm, Git, CodeZero (OpenRouter)        |

## Architecture & Folder Structure
```
mern/
├─ server/                 # Express.js backend
│   ├─ src/
│   │   ├─ routes/         # API route definitions
│   │   ├─ controllers/    # Business logic
│   │   ├─ models/         # Mongoose schemas
│   │   └─ app.js          # Express app setup
│   ├─ .env                # Environment variables (PORT=5001, MONGO_URI)
│   ├─ package.json
│   └─ ...
├─ client/                 # React + Vite frontend
│   ├─ src/
│   │   ├─ components/     # UI components (Dashboard, ExpenseForm, etc.)
│   │   ├─ pages/          # Route‑level pages
│   │   ├─ services/       # API service layer
│   │   └─ App.jsx
│   ├─ .env                # Vite env variables (VITE_API_URL)
│   ├─ package.json
│   └─ ...
├─ screenshots/            # UI screenshots for the README
│   ├─ dashboard.png
│   ├─ expenses.png
│   └─ codezero.png
└─ README.md
```

## API Endpoints

| Method | Endpoint                     | Description                                   | Query Parameters / Path Parameters |
|--------|------------------------------|-----------------------------------------------|------------------------------------|
| GET    | `/api/expenses`              | Retrieve all expense records                  | `?start=YYYY-MM-DD&end=YYYY-MM-DD` (date range) |
| GET    | `/api/expenses/summary`      | Return aggregated summary (total, net, per‑category) | — |
| GET    | `/api/expenses/:id`          | Get a single expense by its MongoDB `_id`     | `:id` (expense identifier) |
| POST   | `/api/expenses`              | Create a new expense entry                    | JSON body: `{ amount, category, description, date }` |
| PUT    | `/api/expenses/:id`          | Update an existing expense                    | `:id` + JSON body with updated fields |
| DELETE | `/api/expenses/:id`          | Delete an expense record                      | `:id` |
| GET    | `/api/expenses?category=Food`| Filter expenses by category (exact match)    | `category=<category>` |
| GET    | `/api/expenses?start=2024-01-01&end=2024-01-31` | Filter by date range | `start` and `end` dates (inclusive) |

*All responses are JSON. Successful operations return HTTP 200 (GET) or 201 (POST) with the created/updated resource; errors return appropriate status codes (400, 404, 500).*

## Setup & Local Installation

1. **Clone the repository**  
   ```bash
   git clone <repo‑url>
   cd mern
   ```

2. **Create a `.env` file in the `server/` directory**  
   ```dotenv
   PORT=5001
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/personal_expenses?retryWrites=true&w=majority
   ```
   *Use the non‑SRV connection string if your Atlas cluster does not support SRV (e.g., when using a legacy connection).*

3. **Install server dependencies**  
   ```bash
   cd server
   npm install
   ```

4. **Start the backend** (nodemon watches for changes)  
   ```bash
   npm run dev
   ```
   The API will be reachable at `http://localhost:5001/api/...`.

5. **Install client dependencies**  
   ```bash
   cd ../client
   npm install
   ```

6. **Start the frontend** (Vite dev server)  
   ```bash
   npm run dev
   ```
   The UI will be available at `http://localhost:5173`.

7. **Optional – use concurrently**  
   For a single‑terminal experience, install `concurrently` and run:  
   ```bash
   npm install -g concurrently
   concurrently "npm run dev --prefix server" "npm run dev --prefix client"
   ```

## Testing & Verification

The project includes an API test suite executed via `npm run test:api`. The suite runs **6 test cases** that verify:

| # | Test Case | What It Verifies |
|---|-----------|------------------|
| 1 | **GET /api/expenses** (empty) | Returns an empty array when no expenses exist. |
| 2 | **POST /api/expenses** | Successfully creates an expense; response contains the saved document with a generated `_id`. |
| 3 | **GET /api/expenses/:id** | Retrieves the exact expense created in test 2. |
| 4 | **PUT /api/expenses/:id** | Updates fields (e.g., amount, category) and returns the modified document. |
| 5 | **DELETE /api/expenses/:id** | Removes the expense; subsequent GET returns 404. |
| 6 | **GET /api/expenses/summary** | Calculates correct totals (sum of amounts), net balance, and per‑category breakdown. |

Run the tests from the `server/` folder:  

```bash
npm run test:api
```

All tests should pass (`PASS` output) indicating the API behaves as documented.

## Screenshots

![Dashboard](screenshots/dashboard.png)

![Expenses](screenshots/expenses.png)

![CodeZero](screenshots/codezero.png)

## AI‑Assisted Development Notes

- **CodeZero + OpenRouter**: Used CodeZero to scaffold the project (generated initial Express routes, Mongoose models, and React components) and to write the test suite. OpenRouter provided the LLM endpoint for rapid code generation and debugging assistance.  
- **CommonJS vs. ESM**: The `server/package.json` originally used `"type": "module"` which conflicted with the existing CommonJS `require` syntax in several files. Switched back to CommonJS (`"type": "commonjs"`) and updated imports accordingly.  
- **MongoDB Atlas Connection**: The default SRV connection string (`mongodb+srv://...`) caused handshake failures on macOS due to network restrictions. Replaced it with the non‑SRV URI format (`mongodb://username:password@host:port/db`) for local development, while keeping the SRV URI in the cloud environment.  
- **Port Change**: macOS’s default `5000` port was already in use by another process. Changed the backend `PORT` to `5001` in `.env` and updated the Vite API base URL accordingly.  

*These notes are recorded in the project’s `MEMORY.md` for future reference.*