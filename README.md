# RoadmapPro — Product Roadmap Dashboard

A comprehensive product roadmap management tool for product managers. Capture requirements, convert them to roadmap items, prioritize using impact/effort analysis, assign to developers, and track tasks through delivery.

## Features

- **Dashboard** — Overview with summary cards, charts (task distribution, category breakdown), team workload, and activity feed
- **Requirements** — Capture requirements from any source (customers, stakeholders, internal, market), filter/search, and convert accepted requirements directly into roadmap items
- **Roadmap** — Kanban board view (Planned → In Progress → Completed → On Hold → Cancelled) and list view with priority scoring. Each item tracks impact, effort, complexity, quarter, and assignee
- **Prioritization Matrix** — Visual impact vs effort matrix with four quadrants (Quick Wins, Major Projects, Fill-Ins, Avoid) plus a ranked priority list with computed scores
- **Task Board** — Kanban board (Backlog → Todo → In Progress → In Review → Done) with quick move actions, story points, due dates, and developer assignment
- **Team Management** — Add team members, view workload breakdown, active tasks, and capacity utilization

## Tech Stack

- **Frontend**: React 19 + Vite + Tailwind CSS v4 + Recharts + Lucide Icons + React Router
- **Backend**: Express.js + SQLite (better-sqlite3)

## Quick Start

```bash
# Install all dependencies
npm run install:all

# Start both server and client
npm run dev
```

The app will be available at **http://localhost:5173** with the API at **http://localhost:3001**.

## Project Structure

```
product_roadmap/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Shared components (Layout, Modal, Badge, EmptyState)
│   │   ├── pages/          # Page components (Dashboard, Requirements, Roadmap, etc.)
│   │   ├── utils/          # API client, constants, helpers
│   │   └── App.jsx         # Router setup
│   └── vite.config.js      # Vite config with proxy to backend
├── server/                 # Express backend
│   ├── index.js            # API routes
│   └── database.js         # SQLite schema, seed data
└── package.json            # Root scripts
```

## Priority Score Formula

```
Priority Score = Impact / ((Effort + Complexity) / 2)
```

Higher scores = better value for effort. Scores >= 1.5 are highlighted as high-priority quick wins.
