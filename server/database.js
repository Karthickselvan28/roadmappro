import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.join(__dirname, "roadmap.db");
const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      avatar_color TEXT DEFAULT '#6366f1',
      capacity INTEGER DEFAULT 100,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS requirements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      source TEXT NOT NULL,
      source_type TEXT DEFAULT 'internal' CHECK(source_type IN ('internal','customer','stakeholder','market','technical')),
      status TEXT DEFAULT 'new' CHECK(status IN ('new','under_review','accepted','rejected','deferred')),
      priority TEXT DEFAULT 'medium' CHECK(priority IN ('critical','high','medium','low')),
      tags TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS roadmap_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      requirement_id INTEGER,
      category TEXT DEFAULT 'feature' CHECK(category IN ('feature','improvement','bugfix','technical_debt','research')),
      quarter TEXT,
      status TEXT DEFAULT 'planned' CHECK(status IN ('planned','in_progress','completed','on_hold','cancelled')),
      impact INTEGER DEFAULT 3 CHECK(impact BETWEEN 1 AND 5),
      effort INTEGER DEFAULT 3 CHECK(effort BETWEEN 1 AND 5),
      complexity INTEGER DEFAULT 3 CHECK(complexity BETWEEN 1 AND 5),
      priority_score REAL GENERATED ALWAYS AS (CAST(impact AS REAL) / ((effort + complexity) / 2.0)) STORED,
      assigned_to INTEGER,
      target_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (requirement_id) REFERENCES requirements(id) ON DELETE SET NULL,
      FOREIGN KEY (assigned_to) REFERENCES team_members(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      roadmap_item_id INTEGER,
      assigned_to INTEGER,
      status TEXT DEFAULT 'backlog' CHECK(status IN ('backlog','todo','in_progress','in_review','done')),
      priority TEXT DEFAULT 'medium' CHECK(priority IN ('critical','high','medium','low')),
      story_points INTEGER DEFAULT 1,
      due_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (roadmap_item_id) REFERENCES roadmap_items(id) ON DELETE SET NULL,
      FOREIGN KEY (assigned_to) REFERENCES team_members(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed with sample data if empty
  const count = db.prepare("SELECT COUNT(*) as c FROM team_members").get();
  if (count.c === 0) {
    seedData();
  }
}

function seedData() {
  const insertMember = db.prepare(
    "INSERT INTO team_members (name, role, avatar_color) VALUES (?, ?, ?)",
  );
  const insertReq = db.prepare(
    "INSERT INTO requirements (title, description, source, source_type, status, priority) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const insertRoadmap = db.prepare(
    "INSERT INTO roadmap_items (title, description, requirement_id, category, quarter, status, impact, effort, complexity, assigned_to, target_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const insertTask = db.prepare(
    "INSERT INTO tasks (title, description, roadmap_item_id, assigned_to, status, priority, story_points, due_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );

  const seedAll = db.transaction(() => {
    // Team members
    insertMember.run("Alex Chen", "Frontend Developer", "#6366f1");
    insertMember.run("Sarah Miller", "Backend Developer", "#ec4899");
    insertMember.run("James Wilson", "Full Stack Developer", "#f59e0b");
    insertMember.run("Priya Sharma", "UX Designer", "#10b981");
    insertMember.run("David Park", "DevOps Engineer", "#3b82f6");

    // Requirements
    insertReq.run(
      "User Authentication Overhaul",
      "Need to support SSO and MFA for enterprise customers",
      "Enterprise Sales Team",
      "customer",
      "accepted",
      "high",
    );
    insertReq.run(
      "Mobile App Performance",
      "App load times exceeding 5s on older devices",
      "Customer Support",
      "customer",
      "accepted",
      "critical",
    );
    insertReq.run(
      "Dashboard Analytics",
      "Stakeholders need real-time analytics on user engagement",
      "VP Product",
      "stakeholder",
      "under_review",
      "high",
    );
    insertReq.run(
      "API Rate Limiting",
      "Need to implement rate limiting to prevent abuse",
      "Engineering Team",
      "technical",
      "accepted",
      "medium",
    );
    insertReq.run(
      "Dark Mode Support",
      "Most requested feature on our feedback portal",
      "Customer Feedback",
      "customer",
      "new",
      "low",
    );
    insertReq.run(
      "Multi-language Support",
      "Expanding to APAC market requires i18n",
      "Growth Team",
      "market",
      "under_review",
      "high",
    );
    insertReq.run(
      "Automated Testing Pipeline",
      "Reduce manual QA effort by 60%",
      "Engineering Lead",
      "internal",
      "accepted",
      "medium",
    );
    insertReq.run(
      "Data Export Feature",
      "Customers need CSV/PDF export for compliance",
      "Compliance Team",
      "customer",
      "new",
      "medium",
    );

    // Roadmap items
    insertRoadmap.run(
      "SSO & MFA Integration",
      "Implement enterprise-grade authentication with SSO and MFA support",
      1,
      "feature",
      "Q1 2026",
      "in_progress",
      5,
      4,
      4,
      2,
      "2026-03-31",
    );
    insertRoadmap.run(
      "Performance Optimization Sprint",
      "Reduce app load time to under 2 seconds",
      2,
      "improvement",
      "Q1 2026",
      "in_progress",
      5,
      3,
      3,
      1,
      "2026-02-28",
    );
    insertRoadmap.run(
      "Analytics Dashboard V2",
      "Build comprehensive analytics with real-time data",
      3,
      "feature",
      "Q2 2026",
      "planned",
      4,
      4,
      3,
      null,
      "2026-06-30",
    );
    insertRoadmap.run(
      "API Gateway & Rate Limiting",
      "Implement API gateway with configurable rate limits",
      4,
      "technical_debt",
      "Q1 2026",
      "completed",
      3,
      2,
      2,
      5,
      "2026-01-31",
    );
    insertRoadmap.run(
      "Dark Mode Implementation",
      "Add system-wide dark mode toggle",
      5,
      "feature",
      "Q2 2026",
      "planned",
      2,
      2,
      1,
      null,
      "2026-05-15",
    );
    insertRoadmap.run(
      "Internationalization Framework",
      "Set up i18n framework and translate to 5 languages",
      6,
      "feature",
      "Q2 2026",
      "planned",
      4,
      5,
      4,
      null,
      "2026-06-30",
    );
    insertRoadmap.run(
      "CI/CD Pipeline Enhancement",
      "Automate testing and deployment pipeline",
      7,
      "technical_debt",
      "Q1 2026",
      "in_progress",
      4,
      3,
      3,
      5,
      "2026-03-15",
    );

    // Tasks
    insertTask.run(
      "Set up SAML provider integration",
      "Configure SAML 2.0 with Okta and Azure AD",
      1,
      2,
      "in_progress",
      "high",
      5,
      "2026-02-20",
    );
    insertTask.run(
      "Build MFA enrollment flow",
      "Design and implement TOTP-based MFA",
      1,
      1,
      "todo",
      "high",
      3,
      "2026-03-01",
    );
    insertTask.run(
      "SSO login page UI",
      "Create SSO provider selection and login flow",
      1,
      4,
      "in_review",
      "medium",
      2,
      "2026-02-15",
    );
    insertTask.run(
      "Implement lazy loading",
      "Add code splitting and lazy loading for routes",
      2,
      1,
      "done",
      "critical",
      3,
      "2026-02-10",
    );
    insertTask.run(
      "Optimize image pipeline",
      "Implement WebP conversion and responsive images",
      2,
      3,
      "in_progress",
      "high",
      5,
      "2026-02-18",
    );
    insertTask.run(
      "Bundle size audit",
      "Analyze and reduce JavaScript bundle size",
      2,
      1,
      "todo",
      "medium",
      2,
      "2026-02-22",
    );
    insertTask.run(
      "Set up Redis caching layer",
      "Implement Redis for API response caching",
      4,
      5,
      "done",
      "medium",
      3,
      "2026-01-20",
    );
    insertTask.run(
      "Configure rate limit rules",
      "Set up per-endpoint rate limiting policies",
      4,
      5,
      "done",
      "medium",
      2,
      "2026-01-25",
    );
    insertTask.run(
      "Set up GitHub Actions workflows",
      "Create CI/CD pipelines for all services",
      7,
      5,
      "in_progress",
      "high",
      5,
      "2026-03-01",
    );
    insertTask.run(
      "Write integration test suite",
      "Add integration tests for critical paths",
      7,
      3,
      "backlog",
      "medium",
      8,
      "2026-03-10",
    );
    insertTask.run(
      "Design analytics dashboard wireframes",
      "Create wireframes for the new analytics view",
      3,
      4,
      "backlog",
      "medium",
      3,
      "2026-04-01",
    );
    insertTask.run(
      "Set up event tracking SDK",
      "Implement client-side event tracking",
      3,
      1,
      "backlog",
      "high",
      5,
      "2026-04-15",
    );
  });

  seedAll();
}

export default db;
