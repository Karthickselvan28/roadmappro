export const REQUIREMENT_STATUSES = [
  "new",
  "under_review",
  "accepted",
  "rejected",
  "deferred",
];
export const REQUIREMENT_PRIORITIES = ["critical", "high", "medium", "low"];
export const SOURCE_TYPES = [
  "internal",
  "customer",
  "stakeholder",
  "market",
  "technical",
];

export const ROADMAP_STATUSES = [
  "planned",
  "in_progress",
  "completed",
  "on_hold",
  "cancelled",
];
export const ROADMAP_CATEGORIES = [
  "feature",
  "improvement",
  "bugfix",
  "technical_debt",
  "research",
];
export const QUARTERS = ["Q1 2026", "Q2 2026", "Q3 2026", "Q4 2026", "Q1 2027"];

export const TASK_STATUSES = [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
];
export const TASK_PRIORITIES = ["critical", "high", "medium", "low"];

export const STATUS_COLORS = {
  // Requirements
  new: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  under_review: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  accepted: {
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
    dot: "bg-green-500",
  },
  rejected: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-500",
  },
  deferred: {
    bg: "bg-gray-50",
    text: "text-gray-700",
    border: "border-gray-200",
    dot: "bg-gray-500",
  },

  // Roadmap
  planned: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  in_progress: {
    bg: "bg-indigo-50",
    text: "text-indigo-700",
    border: "border-indigo-200",
    dot: "bg-indigo-500",
  },
  completed: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  on_hold: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
    dot: "bg-orange-500",
  },
  cancelled: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-500",
  },

  // Tasks
  backlog: {
    bg: "bg-slate-50",
    text: "text-slate-700",
    border: "border-slate-200",
    dot: "bg-slate-400",
  },
  todo: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  in_review: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    dot: "bg-purple-500",
  },
  done: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
};

export const PRIORITY_COLORS = {
  critical: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
  high: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
  },
  medium: {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    border: "border-yellow-200",
  },
  low: {
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
  },
};

export const CATEGORY_COLORS = {
  feature: {
    bg: "bg-violet-50",
    text: "text-violet-700",
    icon: "text-violet-500",
  },
  improvement: {
    bg: "bg-cyan-50",
    text: "text-cyan-700",
    icon: "text-cyan-500",
  },
  bugfix: { bg: "bg-red-50", text: "text-red-700", icon: "text-red-500" },
  technical_debt: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    icon: "text-amber-500",
  },
  research: { bg: "bg-teal-50", text: "text-teal-700", icon: "text-teal-500" },
};

export function formatLabel(str) {
  return str?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "";
}
