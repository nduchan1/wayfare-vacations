# Wayfare

A vacations management system. Registered users browse vacations and like their favourites; administrators manage the vacations and follow the likes in a report. Includes AI travel recommendations and a page that answers free-text questions about the vacations through an MCP server.

**Repository:** https://github.com/nduchan1/wayfare-vacations

## Running with Docker

Requirements: Docker Desktop.

1. For the two AI pages, copy `Backend/.env.example` to `Backend/.env` and set `OPENAI_API_KEY`. Skip this if `Backend/.env` already exists. Everything else works without a key.
2. In the project folder, run:

   ```bash
   docker compose up -d --build
   ```

3. Open **http://localhost:3000**.

The database is created with its sample data on the first start. To go back to the original data, run `docker compose down -v` and start again.

| Service | Address |
| --- | --- |
| Website | http://localhost:3000 |
| REST API | http://localhost:4000/api |
| MySQL | localhost:3307 |

### Sample accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@wayfare.test | admin1234 |
| User | user@wayfare.test | user1234 |

New users can register on the site. Registration always creates a regular user.

## Features

**Users**

- Vacations as cards, nine per page, sorted by start date, with the number of likes
- Like and unlike, and filters for liked, active and upcoming vacations
- AI recommendation for any destination
- Questions about the vacations in free text, for example "Which upcoming vacations are in Europe?"

**Administrators**

- Add, edit and delete vacations, with a cover image
- Report of likes per vacation as a chart, with CSV export
- Both AI pages; administrators cannot like vacations

The server checks every permission and every form rule again, whatever the client sends.

**About the country field:** besides the required fields, every vacation has a country. It makes questions about regions, such as "Which upcoming vacations are in Europe?", reliable, because a destination name alone does not always tell where it is. It is shown on the cards and required in the vacation form.

## Project structure

```
Database/   wayfare.sql (full export: structure and data) and accounts.sql (database accounts)
Backend/    Node.js + TypeScript + Express REST API and MCP server, with tests and a Postman collection
Frontend/   React + TypeScript single-page application
```

| Layer | Stack |
| --- | --- |
| Database | MySQL 8.4 |
| Backend | Node.js, TypeScript, Express 5, mysql2, zod, MCP SDK, OpenAI API |
| Frontend | React 19, TypeScript, React Router, Recharts, Vite, hand-written CSS |

## How the question page works

1. The browser sends the question to `POST /api/ai/question`.
2. The backend connects as an MCP client to its own MCP server at `/mcp` and offers the server's tools to the language model.
3. The model picks tools, the MCP server reads the database, and the model writes an answer from the results.

The MCP server uses a separate database account that can only read two views, `vacation_overview` and `user_statistics` (totals only), so it cannot change anything or see users' details. The one exception is a fixed query for "Which vacations did I like?": the backend sets the user, so the model can never ask about someone else.

## Running without Docker

Requirements: Node.js 22 or newer. The simplest way is to keep the database in Docker:

```bash
docker compose up -d database
```

To use your own MySQL 8.4 server instead, run `Database/wayfare.sql` and then `Database/accounts.sql`, and set `DB_PORT` in `Backend/.env`.

Then start the two projects, each in its own terminal. The backend needs a `Backend/.env` file, copied from `Backend/.env.example`.

```bash
cd Backend
npm install
npm run dev
```

```bash
cd Frontend
npm install
npm run dev
```

Open http://localhost:5173. If the backend is also running in Docker, stop it first with `docker compose stop backend`, because both use port 4000. Uploaded images are kept in a Docker volume when the backend runs in Docker, and in `Backend/uploads` when it does not.

## API

All routes start with `/api`. Except for registration, login, health and images, they need an `Authorization: Bearer <token>` header.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Everyone | Create a user |
| POST | `/auth/login` | Everyone | Log in |
| GET | `/auth/me` | Logged in | The current user |
| GET | `/vacations?filter=&page=` | Logged in | One page of vacations; filter is `all`, `liked`, `active` or `upcoming` |
| GET | `/vacations/:id` | Logged in | One vacation |
| POST | `/vacations` | Admin | Add a vacation (form-data with `image`) |
| PUT | `/vacations/:id` | Admin | Update a vacation (`image` is optional) |
| DELETE | `/vacations/:id` | Admin | Delete a vacation |
| PUT, DELETE | `/vacations/:id/like` | User | Like, unlike |
| GET | `/reports/likes` | Admin | Likes per vacation |
| GET | `/reports/likes.csv` | Admin | The same report as a CSV file |
| POST | `/ai/recommendation` | Logged in | Recommendation for `{ "destination": "Rhodes" }` |
| POST | `/ai/question` | Logged in | Answer to `{ "question": "..." }` |
| GET | `/images/:name` | Everyone | A vacation image |
| GET | `/health` | Everyone | Service status |

### Postman

1. Import `Backend/postman/Wayfare.postman_collection.json`.
2. In **Vacations > Add vacation (admin) > Body**, choose `Backend/postman/sample.jpg` in the `image` row and save the request.
3. Choose **Run collection**. The requests cover every route, including the error cases.

### Tests

Requirements: Node.js 22 or newer, the database container running, and a `Backend/.env` file (a plain copy of `Backend/.env.example` is enough).

```bash
cd Backend
npm install
npm test
```

## Author

Nitai Duchan · [github.com/nduchan1](https://github.com/nduchan1)

Photo credits are in [CREDITS.md](CREDITS.md).
