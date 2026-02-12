import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Filter,
  Inbox,
  ArrowRightCircle,
  Pencil,
  Trash2,
  ChevronDown,
} from "lucide-react";
import { api } from "../utils/api";
import {
  REQUIREMENT_STATUSES,
  REQUIREMENT_PRIORITIES,
  SOURCE_TYPES,
  STATUS_COLORS,
  PRIORITY_COLORS,
  ROADMAP_CATEGORIES,
  QUARTERS,
  formatLabel,
} from "../utils/constants";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";

function RequirementForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      title: "",
      description: "",
      source: "",
      source_type: "internal",
      status: "new",
      priority: "medium",
    },
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          placeholder="What's the requirement?"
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
          placeholder="Describe the requirement in detail..."
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Source *
          </label>
          <input
            type="text"
            required
            value={form.source}
            onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            placeholder="Who requested this?"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Source Type
          </label>
          <select
            value={form.source_type}
            onChange={(e) =>
              setForm((f) => ({ ...f, source_type: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white"
          >
            {SOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {formatLabel(t)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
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
            {REQUIREMENT_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {formatLabel(p)}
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
            {REQUIREMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {formatLabel(s)}
              </option>
            ))}
          </select>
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
          {initial ? "Update" : "Create"} Requirement
        </button>
      </div>
    </form>
  );
}

function ConvertForm({ requirement, team, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    category: "feature",
    quarter: "Q1 2026",
    impact: 3,
    effort: 3,
    complexity: 3,
    assigned_to: "",
    target_date: "",
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="space-y-4"
    >
      <div className="bg-primary-50 rounded-lg p-3 mb-2">
        <p className="text-sm font-medium text-primary-800">
          Converting: {requirement.title}
        </p>
        <p className="text-xs text-primary-600 mt-0.5">
          {requirement.description}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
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
      </div>
      <div className="grid grid-cols-3 gap-4">
        {["impact", "effort", "complexity"].map((field) => (
          <div key={field}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {formatLabel(field)} (1-5)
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
            value={form.assigned_to}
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
            value={form.target_date}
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
          className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
        >
          <ArrowRightCircle className="w-4 h-4" /> Add to Roadmap
        </button>
      </div>
    </form>
  );
}

export default function Requirements() {
  const [requirements, setRequirements] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [convertItem, setConvertItem] = useState(null);

  const load = async () => {
    const [reqs, members] = await Promise.all([
      api.getRequirements(),
      api.getTeam(),
    ]);
    setRequirements(reqs);
    setTeam(members);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (data) => {
    await api.createRequirement(data);
    setShowCreate(false);
    load();
  };

  const handleUpdate = async (data) => {
    await api.updateRequirement(editItem.id, data);
    setEditItem(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this requirement?")) return;
    await api.deleteRequirement(id);
    load();
  };

  const handleConvert = async (data) => {
    await api.convertRequirement(convertItem.id, data);
    setConvertItem(null);
    load();
  };

  const filtered = requirements.filter((r) => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (
      search &&
      !r.title.toLowerCase().includes(search.toLowerCase()) &&
      !r.source.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Requirements</h1>
          <p className="text-sm text-gray-500 mt-1">
            Capture, review, and promote requirements to your roadmap
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Requirement
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search requirements..."
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {["all", ...REQUIREMENT_STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                filterStatus === s
                  ? "bg-primary-50 border-primary-200 text-primary-700"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {s === "all" ? "All" : formatLabel(s)}
            </button>
          ))}
        </div>
      </div>

      {/* Requirements List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No requirements found"
          description="Start capturing requirements from your stakeholders, customers, and team."
          action={
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add First Requirement
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-gray-900">
                      {req.title}
                    </h3>
                    <Badge color={STATUS_COLORS[req.status]}>
                      {req.status}
                    </Badge>
                    <Badge color={PRIORITY_COLORS[req.priority]}>
                      {req.priority}
                    </Badge>
                  </div>
                  {req.description && (
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                      {req.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                    <span>
                      From:{" "}
                      <span className="text-gray-600 font-medium">
                        {req.source}
                      </span>
                    </span>
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-500">
                      {formatLabel(req.source_type)}
                    </span>
                    <span>{new Date(req.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {req.status !== "accepted" && req.status !== "rejected" && (
                    <button
                      onClick={() => setConvertItem(req)}
                      className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                      title="Convert to roadmap item"
                    >
                      <ArrowRightCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => setEditItem(req)}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(req.id)}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="New Requirement"
      >
        <RequirementForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
      <Modal
        isOpen={!!editItem}
        onClose={() => setEditItem(null)}
        title="Edit Requirement"
      >
        {editItem && (
          <RequirementForm
            initial={editItem}
            onSubmit={handleUpdate}
            onCancel={() => setEditItem(null)}
          />
        )}
      </Modal>
      <Modal
        isOpen={!!convertItem}
        onClose={() => setConvertItem(null)}
        title="Convert to Roadmap Item"
        size="lg"
      >
        {convertItem && (
          <ConvertForm
            requirement={convertItem}
            team={team}
            onSubmit={handleConvert}
            onCancel={() => setConvertItem(null)}
          />
        )}
      </Modal>
    </div>
  );
}
