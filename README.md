# SignalSense

[Open the live demo](https://pulla-lithin-kumar-ai.sparklingcucumber.chatgpt.site/projects/signalsense/) · [Portfolio](https://pulla-lithin-kumar-ai.sparklingcucumber.chatgpt.site/)

Trainable Naive Bayes sentiment classification, with a working browser interface, HTTP API, and a persistent SQLite database for saved experiments. Built as a new portfolio project by Pulla Lithin Kumar with AI-assisted development. No prior production work or sole-authorship claims are implied.

## Run

Install Node.js 24 or newer. No npm dependencies, API keys or paid services are required.

```sh
npm start
```

Open http://127.0.0.1:4174. The interactive app opens automatically. Use **Save experiment** to save your current work, then select a saved entry and choose **Load** to restore it, including after a server restart.

Run `npm test` for API/database checks. Set `PORT` to select another local port. The server binds to loopback by default. `HOST` may be configured deliberately for hosting.

## Database

On first launch, the app creates `data/experiments.sqlite` with the schema:

```sql
CREATE TABLE experiments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

Each experiment is a JSON snapshot of the current SignalSense workspace. Saved input data is private to your server, not the GitHub repository. Database files are excluded from Git. SQLite WAL mode supports ordinary concurrent local access. A persistent disk is required when hosting; ephemeral serverless storage will not retain experiments.

## API

- `GET /api/health`: server/database status
- `GET /api/experiments`: saved experiment IDs, names and timestamps
- `POST /api/experiments`: JSON `{"name":"Experiment name","payload":{...}}`
- `GET /api/experiments/:id`: load a saved experiment

The API enforces a 512 KB JSON body limit, validates names/payload shape, uses parameterized SQL, and rejects browser writes from other origins. This is a single-user local app. Add authentication, authorization, HTTPS, rate limiting and per-user data isolation before exposing a database-backed deployment to the public internet.

## Project structure

- `public/index.html`: independent project entry point
- `public/app.js`: demo logic and snapshot/restore hooks
- `public/algorithms.js`: actual algorithm implementations
- `public/persistence.js`: save/load interface and API requests
- `server.cjs`: static server and SQLite API
- `server.test.cjs`: temporary-database persistence and input-validation checks
- `ALGORITHM_GUIDE.md`: algorithms, limitations and interview discussion

The calculations run in the browser. The server stores snapshots; it is not a hosted AI inference service. Synthetic examples are illustrative, and no production accuracy is claimed. The public demo uses the portfolio's hosted Cloudflare D1 database, scoped to a random browser workspace. This independent repository uses SQLite when run locally. Both support saving and loading experiment state without an AI API key.

