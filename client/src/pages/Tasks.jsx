import { useState, useEffect } from "react";
import {
  Plus,
  KanbanSquare,
  Pencil,
  Trash2,
  Calendar,
  User,
  GripVertical,
  ChevronRight,
  Clock,
  Zap,
} from "lucide-react";
import { api } from "../utils/api";
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  STATUS_COLORS,
  PRIORITY_COLORS,
  formatLabel,
} from "../utils/constants";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";

const COLUMN_ICONS = {
  backlog: "📋",
  todo: "📌",
  in_progress: "🔨",
  in_review: "🔍",
  done: "✅",
};

function TaskForm({ initial, team, roadmapItems, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      title: "",
      description: "",
      roadmap_item_id: "",
      assigned_to: "",
      status: "backlog",
      priority: "medium",
      story_points: 1,
      due_date: "",
    },
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title *
        </label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          placeholder="What needs to be done?"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          rows={3}
          value={form.description || ""}
          onChange={(e) =>
            setForm((f) => ({ ...f, description: e.target.value }))
          }
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-none"
          placeholder="Add more details..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Roadmap Item
          </label>
          <select
            value={form.roadmap_item_id || ""}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                roadmap_item_id: e.target.value || null,
              }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="">None</option>
            {roadmapItems.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assign To
          </label>
          <select
            value={form.assigned_to || ""}
            onChange={(e) =>
              setForm((f) => ({ ...f, assigned_to: e.target.value || null }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            <option value="">Unassigned</option>
            {team.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {formatLabel(s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select
            value={form.priority}
            onChange={(e) =>
              setForm((f) => ({ ...f, priority: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {formatLabel(p)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Story Points
          </label>
          <input
            type="number"
            min={1}
            max={21}
            value={form.story_points}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                story_points: parseInt(e.target.value) || 1,
              }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Due Date
        </label>
        <input
          type="date"
          value={form.due_date || ""}
          onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
        >
          {initial ? "Update" : "Create"} Task
        </button>
      </div>
    </form>
  );
}

function TaskCard({ task, onEdit, onDelete, onMove }) {
  const isOverdue =
    task.due_date &&
    new Date(task.due_date) < new Date() &&
    task.status !== "done";
  const statusIdx = TASK_STATUSES.indexOf(task.status);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 hover:shadow-md transition-all group animate-fade-in">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge color={PRIORITY_COLORS[task.priority]}>{task.priority}</Badge>
          {task.story_points > 0 && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-600">
              <Zap className="w-2.5 h-2.5" /> {task.story_points}
            </span>
          )}
        </div>
        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="p-1 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <Pencil className="w-3 h-3" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      <h4 className="text-sm font-medium text-gray-900 mb-1">{task.title}</h4>
      {task.description && (
        <p className="text-xs text-gray-500 line-clamp-2 mb-2">
          {task.description}
        </p>
      )}

      {task.roadmap_item_title && (
        <div className="text-[10px] text-primary-600 bg-primary-50 rounded px-1.5 py-0.5 inline-block mb-2">
          {task.roadmap_item_title}
        </div>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-2">
          {task.assignee_name ? (
            <div className="flex items-center gap-1">
              <span
                className="w-5 h-5 rounded-full text-[8px] text-white flex items-center justify-center font-bold"
                style={{ backgroundColor: task.assignee_color }}
              >
                {task.assignee_name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </span>
              <span className="text-[11px] text-gray-500">
                {task.assignee_name.split(" ")[0]}
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-gray-400">Unassigned</span>
          )}
        </div>
        {task.due_date && (
          <span
            className={`text-[11px] flex items-center gap-0.5 ${isOverdue ? "text-red-500 font-medium" : "text-gray-400"}`}
          >
            <Clock className="w-3 h-3" />
            {new Date(task.due_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        )}
      </div>

      {/* Quick move buttons */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          disabled={statusIdx === 0}
          onClick={() => onMove(task, TASK_STATUSES[statusIdx - 1])}
          className="text-[10px] text-gray-500 hover:text-primary-600 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ← Move Back
        </button>
        <button
          disabled={statusIdx === TASK_STATUSES.length - 1}
          onClick={() => onMove(task, TASK_STATUSES[statusIdx + 1])}
          className="text-[10px] text-gray-500 hover:text-primary-600 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-0.5"
        >
          Move Forward →
        </button>
      </div>
    </div>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [roadmapItems, setRoadmapItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState("backlog");

  const load = async () => {
    const [t, tm, ri] = await Promise.all([
      api.getTasks(),
      api.getTeam(),
      api.getRoadmap(),
    ]);
    setTasks(t);
    setTeam(tm);
    setRoadmapItems(ri);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (data) => {
    await api.createTask(data);
    setShowCreate(false);
    load();
  };

  const handleUpdate = async (data) => {
    await api.updateTask(editItem.id, data);
    setEditItem(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this task?")) return;
    await api.deleteTask(id);
    load();
  };

  const handleMove = async (task, newStatus) => {
    await api.updateTask(task.id, { ...task, status: newStatus });
    load();
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );

  // Group by status
  const columns = {};
  TASK_STATUSES.forEach((s) => {
    columns[s] = [];
  });
  tasks.forEach((task) => {
    if (columns[task.status]) columns[task.status].push(task);
  });

  // Stats for header
  const totalPoints = tasks.reduce((sum, t) => sum + (t.story_points || 0), 0);
  const donePoints = tasks
    .filter((t) => t.status === "done")
    .reduce((sum, t) => sum + (t.story_points || 0), 0);

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Task Board</h1>
          <p className="text-sm text-gray-500 mt-1">
            {tasks.length} tasks · {donePoints}/{totalPoints} story points
            completed
          </p>
        </div>
        <button
          onClick={() => {
            setDefaultStatus("backlog");
            setShowCreate(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={KanbanSquare}
          title="No tasks yet"
          description="Create tasks to start managing your development workflow."
          action={
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create First Task
            </button>
          }
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {TASK_STATUSES.map((status) => {
            const colTasks = columns[status];
            const colPoints = colTasks.reduce(
              (s, t) => s + (t.story_points || 0),
              0,
            );

            return (
              <div key={status} className="min-w-[280px] w-[280px] shrink-0">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{COLUMN_ICONS[status]}</span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      {formatLabel(status)}
                    </h3>
                    <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      {colTasks.length}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">{colPoints} pts</span>
                </div>

                <div className="space-y-3 min-h-[200px] bg-gray-50/50 rounded-xl p-2">
                  {colTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={setEditItem}
                      onDelete={handleDelete}
                      onMove={handleMove}
                    />
                  ))}

                  <button
                    onClick={() => {
                      setDefaultStatus(status);
                      setShowCreate(true);
                    }}
                    className="w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-xs text-gray-400 hover:text-primary-600 hover:border-primary-300 transition-colors flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="New Task"
        size="lg"
      >
        <TaskForm
          team={team}
          roadmapItems={roadmapItems}
          initial={{
            title: "",
            description: "",
            roadmap_item_id: "",
            assigned_to: "",
            status: defaultStatus,
            priority: "medium",
            story_points: 1,
            due_date: "",
          }}
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
      <Modal
        isOpen={!!editItem}
        onClose={() => setEditItem(null)}
        title="Edit Task"
        size="lg"
      >
        {editItem && (
          <TaskForm
            initial={editItem}
            team={team}
            roadmapItems={roadmapItems}
            onSubmit={handleUpdate}
            onCancel={() => setEditItem(null)}
          />
        )}
      </Modal>
    </div>
  );
}
