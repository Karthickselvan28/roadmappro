import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import db, { initDatabase } from "./database.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// ─── SERVE FRONTEND IN PRODUCTION ───────────────────────────────
const clientDist = path.join(__dirname, "..", "client", "dist");
app.use(express.static(clientDist));

// ─── TEAM MEMBERS ───────────────────────────────────────────────
app.get("/api/team", (req, res) => {
  const members = db.prepare("SELECT * FROM team_members ORDER BY name").all();
  res.json(members);
});

app.post("/api/team", (req, res) => {
  const { name, role, avatar_color, capacity } = req.body;
  const result = db
    .prepare(
      "INSERT INTO team_members (name, role, avatar_color, capacity) VALUES (?, ?, ?, ?)",
    )
    .run(name, role, avatar_color || "#6366f1", capacity || 100);
  const member = db
    .prepare("SELECT * FROM team_members WHERE id = ?")
    .get(result.lastInsertRowid);
  res.status(201).json(member);
});

app.put("/api/team/:id", (req, res) => {
  const { name, role, avatar_color, capacity } = req.body;
  db.prepare(
    "UPDATE team_members SET name = ?, role = ?, avatar_color = ?, capacity = ? WHERE id = ?",
  ).run(name, role, avatar_color, capacity, req.params.id);
  const member = db
    .prepare("SELECT * FROM team_members WHERE id = ?")
    .get(req.params.id);
  res.json(member);
});

app.delete("/api/team/:id", (req, res) => {
  db.prepare("DELETE FROM team_members WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

// ─── REQUIREMENTS ───────────────────────────────────────────────
app.get("/api/requirements", (req, res) => {
  const requirements = db
    .prepare("SELECT * FROM requirements ORDER BY created_at DESC")
    .all();
  res.json(
    requirements.map((r) => ({ ...r, tags: JSON.parse(r.tags || "[]") })),
  );
});

app.post("/api/requirements", (req, res) => {
  const { title, description, source, source_type, status, priority, tags } =
    req.body;
  const result = db
    .prepare(
      "INSERT INTO requirements (title, description, source, source_type, status, priority, tags) VALUES (?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      title,
      description,
      source,
      source_type || "internal",
      status || "new",
      priority || "medium",
      JSON.stringify(tags || []),
    );
  const requirement = db
    .prepare("SELECT * FROM requirements WHERE id = ?")
    .get(result.lastInsertRowid);
  logActivity(
    "requirement",
    requirement.id,
    "created",
    `Requirement "${title}" created`,
  );
  res
    .status(201)
    .json({ ...requirement, tags: JSON.parse(requirement.tags || "[]") });
});

app.put("/api/requirements/:id", (req, res) => {
  const { title, description, source, source_type, status, priority, tags } =
    req.body;
  db.prepare(
    "UPDATE requirements SET title = ?, description = ?, source = ?, source_type = ?, status = ?, priority = ?, tags = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
  ).run(
    title,
    description,
    source,
    source_type,
    status,
    priority,
    JSON.stringify(tags || []),
    req.params.id,
  );
  const requirement = db
    .prepare("SELECT * FROM requirements WHERE id = ?")
    .get(req.params.id);
  logActivity(
    "requirement",
    requirement.id,
    "updated",
    `Requirement "${title}" updated`,
  );
  res.json({ ...requirement, tags: JSON.parse(requirement.tags || "[]") });
});

app.delete("/api/requirements/:id", (req, res) => {
  db.prepare("DELETE FROM requirements WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

// Convert requirement to roadmap item
app.post("/api/requirements/:id/convert", (req, res) => {
  const requirement = db
    .prepare("SELECT * FROM requirements WHERE id = ?")
    .get(req.params.id);
  if (!requirement)
    return res.status(404).json({ error: "Requirement not found" });

  const {
    category,
    quarter,
    impact,
    effort,
    complexity,
    assigned_to,
    target_date,
  } = req.body;
  const result = db
    .prepare(
      "INSERT INTO roadmap_items (title, description, requirement_id, category, quarter, impact, effort, complexity, assigned_to, target_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      requirement.title,
      requirement.description,
      requirement.id,
      category || "feature",
      quarter,
      impact || 3,
      effort || 3,
      complexity || 3,
      assigned_to,
      target_date,
    );

  db.prepare(
    "UPDATE requirements SET status = 'accepted', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
  ).run(requirement.id);

  const item = db
    .prepare("SELECT * FROM roadmap_items WHERE id = ?")
    .get(result.lastInsertRowid);
  logActivity(
    "roadmap_item",
    item.id,
    "created",
    `Roadmap item created from requirement "${requirement.title}"`,
  );
  res.status(201).json(item);
});

// ─── ROADMAP ITEMS ──────────────────────────────────────────────
app.get("/api/roadmap", (req, res) => {
  const items = db
    .prepare(
      `
    SELECT ri.*, tm.name as assignee_name, tm.avatar_color as assignee_color, r.title as requirement_title
    FROM roadmap_items ri
    LEFT JOIN team_members tm ON ri.assigned_to = tm.id
    LEFT JOIN requirements r ON ri.requirement_id = r.id
    ORDER BY ri.priority_score DESC
  `,
    )
    .all();
  res.json(items);
});

app.post("/api/roadmap", (req, res) => {
  const {
    title,
    description,
    requirement_id,
    category,
    quarter,
    status,
    impact,
    effort,
    complexity,
    assigned_to,
    target_date,
  } = req.body;
  const result = db
    .prepare(
      "INSERT INTO roadmap_items (title, description, requirement_id, category, quarter, status, impact, effort, complexity, assigned_to, target_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      title,
      description,
      requirement_id,
      category || "feature",
      quarter,
      status || "planned",
      impact || 3,
      effort || 3,
      complexity || 3,
      assigned_to,
      target_date,
    );
  const item = db
    .prepare("SELECT * FROM roadmap_items WHERE id = ?")
    .get(result.lastInsertRowid);
  logActivity(
    "roadmap_item",
    item.id,
    "created",
    `Roadmap item "${title}" created`,
  );
  res.status(201).json(item);
});

app.put("/api/roadmap/:id", (req, res) => {
  const {
    title,
    description,
    category,
    quarter,
    status,
    impact,
    effort,
    complexity,
    assigned_to,
    target_date,
  } = req.body;
  db.prepare(
    "UPDATE roadmap_items SET title = ?, description = ?, category = ?, quarter = ?, status = ?, impact = ?, effort = ?, complexity = ?, assigned_to = ?, target_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
  ).run(
    title,
    description,
    category,
    quarter,
    status,
    impact,
    effort,
    complexity,
    assigned_to,
    target_date,
    req.params.id,
  );
  const item = db
    .prepare(
      `
    SELECT ri.*, tm.name as assignee_name, tm.avatar_color as assignee_color
    FROM roadmap_items ri LEFT JOIN team_members tm ON ri.assigned_to = tm.id
    WHERE ri.id = ?
  `,
    )
    .get(req.params.id);
  logActivity(
    "roadmap_item",
    item.id,
    "updated",
    `Roadmap item "${title}" updated to ${status}`,
  );
  res.json(item);
});

app.delete("/api/roadmap/:id", (req, res) => {
  db.prepare("DELETE FROM roadmap_items WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

// ─── TASKS ──────────────────────────────────────────────────────
app.get("/api/tasks", (req, res) => {
  const tasks = db
    .prepare(
      `
    SELECT t.*, tm.name as assignee_name, tm.avatar_color as assignee_color, ri.title as roadmap_item_title
    FROM tasks t
    LEFT JOIN team_members tm ON t.assigned_to = tm.id
    LEFT JOIN roadmap_items ri ON t.roadmap_item_id = ri.id
    ORDER BY t.created_at DESC
  `,
    )
    .all();
  res.json(tasks);
});

app.post("/api/tasks", (req, res) => {
  const {
    title,
    description,
    roadmap_item_id,
    assigned_to,
    status,
    priority,
    story_points,
    due_date,
  } = req.body;
  const result = db
    .prepare(
      "INSERT INTO tasks (title, description, roadmap_item_id, assigned_to, status, priority, story_points, due_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      title,
      description,
      roadmap_item_id,
      assigned_to,
      status || "backlog",
      priority || "medium",
      story_points || 1,
      due_date,
    );
  const task = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(result.lastInsertRowid);
  logActivity("task", task.id, "created", `Task "${title}" created`);
  res.status(201).json(task);
});

app.put("/api/tasks/:id", (req, res) => {
  const {
    title,
    description,
    roadmap_item_id,
    assigned_to,
    status,
    priority,
    story_points,
    due_date,
  } = req.body;
  db.prepare(
    "UPDATE tasks SET title = ?, description = ?, roadmap_item_id = ?, assigned_to = ?, status = ?, priority = ?, story_points = ?, due_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
  ).run(
    title,
    description,
    roadmap_item_id,
    assigned_to,
    status,
    priority,
    story_points,
    due_date,
    req.params.id,
  );
  const task = db
    .prepare(
      `
    SELECT t.*, tm.name as assignee_name, tm.avatar_color as assignee_color, ri.title as roadmap_item_title
    FROM tasks t
    LEFT JOIN team_members tm ON t.assigned_to = tm.id
    LEFT JOIN roadmap_items ri ON t.roadmap_item_id = ri.id
    WHERE t.id = ?
  `,
    )
    .get(req.params.id);
  logActivity("task", task.id, "updated", `Task "${title}" status: ${status}`);
  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

// ─── DASHBOARD STATS ────────────────────────────────────────────
app.get("/api/dashboard/stats", (req, res) => {
  const reqStats = db
    .prepare(
      `
    SELECT status, COUNT(*) as count FROM requirements GROUP BY status
  `,
    )
    .all();

  const roadmapStats = db
    .prepare(
      `
    SELECT status, COUNT(*) as count FROM roadmap_items GROUP BY status
  `,
    )
    .all();

  const taskStats = db
    .prepare(
      `
    SELECT status, COUNT(*) as count FROM tasks GROUP BY status
  `,
    )
    .all();

  const tasksByPriority = db
    .prepare(
      `
    SELECT priority, COUNT(*) as count FROM tasks GROUP BY priority
  `,
    )
    .all();

  const roadmapByCategory = db
    .prepare(
      `
    SELECT category, COUNT(*) as count FROM roadmap_items GROUP BY category
  `,
    )
    .all();

  const roadmapByQuarter = db
    .prepare(
      `
    SELECT quarter, status, COUNT(*) as count FROM roadmap_items GROUP BY quarter, status ORDER BY quarter
  `,
    )
    .all();

  const teamWorkload = db
    .prepare(
      `
    SELECT tm.name, tm.avatar_color,
      COUNT(CASE WHEN t.status IN ('todo','in_progress','in_review') THEN 1 END) as active_tasks,
      SUM(CASE WHEN t.status IN ('todo','in_progress','in_review') THEN t.story_points ELSE 0 END) as active_points
    FROM team_members tm
    LEFT JOIN tasks t ON tm.id = t.assigned_to
    GROUP BY tm.id
  `,
    )
    .all();

  const recentActivity = db
    .prepare(
      `
    SELECT * FROM activity_log ORDER BY created_at DESC LIMIT 10
  `,
    )
    .all();

  const totalRequirements = db
    .prepare("SELECT COUNT(*) as c FROM requirements")
    .get().c;
  const totalRoadmapItems = db
    .prepare("SELECT COUNT(*) as c FROM roadmap_items")
    .get().c;
  const totalTasks = db.prepare("SELECT COUNT(*) as c FROM tasks").get().c;
  const completedTasks = db
    .prepare("SELECT COUNT(*) as c FROM tasks WHERE status = 'done'")
    .get().c;

  res.json({
    summary: {
      totalRequirements,
      totalRoadmapItems,
      totalTasks,
      completedTasks,
    },
    requirementsByStatus: reqStats,
    roadmapByStatus: roadmapStats,
    tasksByStatus: taskStats,
    tasksByPriority,
    roadmapByCategory,
    roadmapByQuarter,
    teamWorkload,
    recentActivity,
  });
});

// ─── ACTIVITY LOG ───────────────────────────────────────────────
app.get("/api/activity", (req, res) => {
  const limit = parseInt(req.query.limit) || 20;
  const activities = db
    .prepare("SELECT * FROM activity_log ORDER BY created_at DESC LIMIT ?")
    .all(limit);
  res.json(activities);
});

function logActivity(entityType, entityId, action, details) {
  db.prepare(
    "INSERT INTO activity_log (entity_type, entity_id, action, details) VALUES (?, ?, ?, ?)",
  ).run(entityType, entityId, action, details);
}

// ─── SPA FALLBACK (must be after API routes) ───────────────────
app.use((req, res, next) => {
  // Only serve index.html for non-API GET requests (SPA routing)
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    res.sendFile(path.join(clientDist, "index.html"));
  } else {
    next();
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Product Roadmap running on http://localhost:${PORT}`);
});
