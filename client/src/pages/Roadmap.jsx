import { useState, useEffect } from "react";
import {
  Plus,
  Map,
  Pencil,
  Trash2,
  Calendar,
  User,
  ArrowUpDown,
  LayoutGrid,
  List,
} from "lucide-react";
import { api } from "../utils/api";
import {
  ROADMAP_STATUSES,
  ROADMAP_CATEGORIES,
  QUARTERS,
  STATUS_COLORS,
  CATEGORY_COLORS,
  formatLabel,
} from "../utils/constants";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";

function RoadmapForm({ initial, team, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      title: "",
      description: "",
      category: "feature",
      quarter: "Q1 2026",
      status: "planned",
      impact: 3,
      effort: 3,
      complexity: 3,
      assigned_to: "",
      target_date: "",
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
          placeholder="Feature or initiative name"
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
          placeholder="Describe the scope and goals..."
        />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            value={form.category}
            onChange={(e) =>
              setForm((f) => ({ ...f, category: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            {ROADMAP_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {formatLabel(c)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quarter
          </label>
          <select
            value={form.quarter}
            onChange={(e) =>
              setForm((f) => ({ ...f, quarter: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            {QUARTERS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={form.status}
            onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            {ROADMAP_STATUSES.map((s) => (
              <option key={s} value={s}>
                {formatLabel(s)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {["impact", "effort", "complexity"].map((field) => (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {formatLabel(field)}
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={form[field]}
              onChange={(e) =>
                setForm((f) => ({ ...f, [field]: parseInt(e.target.value) }))
              }
              className="w-full accent-primary-600"
            />
            <div className="flex justify-between text-xs text-gray-400">
              <span>Low</span>
              <span className="font-semibold text-primary-600">
                {form[field]}
              </span>
              <span>High</span>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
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
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Target Date
          </label>
          <input
            type="date"
            value={form.target_date || ""}
            onChange={(e) =>
              setForm((f) => ({ ...f, target_date: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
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
          {initial ? "Update" : "Create"} Item
        </button>
      </div>
    </form>
  );
}

function RoadmapCard({ item, onEdit, onDelete, onStatusChange }) {
  const catColor = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.feature;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-all group animate-fade-in">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Badge color={catColor}>{item.category}</Badge>
            <Badge color={STATUS_COLORS[item.status]}>{item.status}</Badge>
          </div>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-xs text-gray-500 line-clamp-2 mb-2">
              {item.description}
            </p>
          )}
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-gray-400">
              <Calendar className="w-3 h-3" /> {item.quarter}
            </span>
            {item.assignee_name && (
              <span className="flex items-center gap-1">
                <span
                  className="w-4 h-4 rounded-full text-[8px] text-white flex items-center justify-center font-bold"
                  style={{ backgroundColor: item.assignee_color }}
                >
                  {item.assignee_name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
                <span className="text-gray-500">{item.assignee_name}</span>
              </span>
            )}
          </div>

          {/* Score bar */}
          <div className="flex items-center gap-4 mt-3">
            <div className="flex-1 grid grid-cols-3 gap-2 text-[10px]">
              <div>
                <span className="text-gray-400">Impact</span>
                <div className="flex gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full ${i <= item.impact ? "bg-emerald-400" : "bg-gray-200"}`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Effort</span>
                <div className="flex gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full ${i <= item.effort ? "bg-amber-400" : "bg-gray-200"}`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <span className="text-gray-400">Complexity</span>
                <div className="flex gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full ${i <= item.complexity ? "bg-red-400" : "bg-gray-200"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="text-center">
              <div className="text-[10px] text-gray-400">Score</div>
              <div
                className={`text-sm font-bold ${item.priority_score >= 1.5 ? "text-emerald-600" : item.priority_score >= 1 ? "text-amber-600" : "text-red-600"}`}
              >
                {item.priority_score?.toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(item)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(item.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Roadmap() {
  const [items, setItems] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("board"); // board or list
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [sortBy, setSortBy] = useState("priority_score");

  const load = async () => {
    const [roadmapItems, members] = await Promise.all([
      api.getRoadmap(),
      api.getTeam(),
    ]);
    setItems(roadmapItems);
    setTeam(members);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (data) => {
    await api.createRoadmapItem(data);
    setShowCreate(false);
    load();
  };

  const handleUpdate = async (data) => {
    await api.updateRoadmapItem(editItem.id, data);
    setEditItem(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this roadmap item?")) return;
    await api.deleteRoadmapItem(id);
    load();
  };

  const handleStatusChange = async (item, newStatus) => {
    await api.updateRoadmapItem(item.id, { ...item, status: newStatus });
    load();
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );

  // Group by status for board view
  const grouped = {};
  ROADMAP_STATUSES.forEach((s) => {
    grouped[s] = [];
  });
  items.forEach((item) => {
    if (grouped[item.status]) grouped[item.status].push(item);
  });

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Roadmap</h1>
          <p className="text-sm text-gray-500 mt-1">
            Plan and track your product initiatives across quarters
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setView("board")}
              className={`p-2 rounded-md transition-colors ${view === "board" ? "bg-white shadow-sm text-primary-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`p-2 rounded-md transition-colors ${view === "list" ? "bg-white shadow-sm text-primary-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Item
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Map}
          title="No roadmap items yet"
          description="Convert requirements or create items directly to start building your roadmap."
          action={
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create First Item
            </button>
          }
        />
      ) : view === "board" ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {ROADMAP_STATUSES.map((status) => (
            <div key={status} className="min-w-[280px] w-[280px] shrink-0">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${STATUS_COLORS[status]?.dot}`}
                  />
                  <h3 className="text-sm font-semibold text-gray-700">
                    {formatLabel(status)}
                  </h3>
                </div>
                <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {grouped[status].length}
                </span>
              </div>
              <div className="space-y-3">
                {grouped[status].map((item) => (
                  <RoadmapCard
                    key={item.id}
                    item={item}
                    onEdit={setEditItem}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Title
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Category
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Quarter
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Status
                </th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">
                  Impact
                </th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">
                  Effort
                </th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">
                  Score
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Assignee
                </th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[...items]
                .sort((a, b) => b.priority_score - a.priority_score)
                .map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 group">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {item.title}
                    </td>
                    <td className="px-4 py-3">
                      <Badge color={CATEGORY_COLORS[item.category]}>
                        {item.category}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{item.quarter}</td>
                    <td className="px-4 py-3">
                      <Badge color={STATUS_COLORS[item.status]}>
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">{item.impact}</td>
                    <td className="px-4 py-3 text-center">{item.effort}</td>
                    <td
                      className="px-4 py-3 text-center font-bold"
                      style={{
                        color:
                          item.priority_score >= 1.5
                            ? "#059669"
                            : item.priority_score >= 1
                              ? "#d97706"
                              : "#dc2626",
                      }}
                    >
                      {item.priority_score?.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {item.assignee_name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => setEditItem(item)}
                          className="p-1.5 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Add Roadmap Item"
        size="lg"
      >
        <RoadmapForm
          team={team}
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
      <Modal
        isOpen={!!editItem}
        onClose={() => setEditItem(null)}
        title="Edit Roadmap Item"
        size="lg"
      >
        {editItem && (
          <RoadmapForm
            initial={editItem}
            team={team}
            onSubmit={handleUpdate}
            onCancel={() => setEditItem(null)}
          />
        )}
      </Modal>
    </div>
  );
}
