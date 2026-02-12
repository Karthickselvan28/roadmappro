import { useState, useEffect } from "react";
import { Plus, Users, Pencil, Trash2, KanbanSquare, Zap } from "lucide-react";
import { api } from "../utils/api";
import {
  STATUS_COLORS,
  PRIORITY_COLORS,
  formatLabel,
} from "../utils/constants";
import Modal from "../components/Modal";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";

const AVATAR_COLORS = [
  "#6366f1",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
  "#f97316",
  "#14b8a6",
];

function MemberForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      name: "",
      role: "",
      avatar_color:
        AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      capacity: 100,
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
          Name *
        </label>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          placeholder="Full name"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Role *
        </label>
        <input
          type="text"
          required
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          placeholder="e.g. Frontend Developer, UX Designer"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Avatar Color
        </label>
        <div className="flex gap-2 flex-wrap">
          {AVATAR_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setForm((f) => ({ ...f, avatar_color: c }))}
              className={`w-8 h-8 rounded-full transition-all ${form.avatar_color === c ? "ring-2 ring-offset-2 ring-gray-400 scale-110" : "hover:scale-110"}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Capacity (%)
        </label>
        <input
          type="number"
          min={0}
          max={100}
          value={form.capacity}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              capacity: parseInt(e.target.value) || 100,
            }))
          }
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
          {initial ? "Update" : "Add"} Member
        </button>
      </div>
    </form>
  );
}

export default function Team() {
  const [team, setTeam] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const load = async () => {
    const [members, allTasks] = await Promise.all([
      api.getTeam(),
      api.getTasks(),
    ]);
    setTeam(members);
    setTasks(allTasks);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (data) => {
    await api.createMember(data);
    setShowCreate(false);
    load();
  };

  const handleUpdate = async (data) => {
    await api.updateMember(editItem.id, data);
    setEditItem(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this team member?")) return;
    await api.deleteMember(id);
    load();
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Team</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your team members and view their workload
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {team.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No team members"
          description="Add your development team to start assigning tasks."
          action={
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add First Member
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {team.map((member) => {
            const memberTasks = tasks.filter(
              (t) => t.assigned_to === member.id,
            );
            const activeTasks = memberTasks.filter((t) =>
              ["todo", "in_progress", "in_review"].includes(t.status),
            );
            const doneTasks = memberTasks.filter((t) => t.status === "done");
            const activePoints = activeTasks.reduce(
              (s, t) => s + (t.story_points || 0),
              0,
            );
            const totalPoints = memberTasks.reduce(
              (s, t) => s + (t.story_points || 0),
              0,
            );

            return (
              <div
                key={member.id}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold"
                      style={{ backgroundColor: member.avatar_color }}
                    >
                      {member.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">
                        {member.name}
                      </h3>
                      <p className="text-xs text-gray-500">{member.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setEditItem(member)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(member.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-2 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-gray-900">
                      {activeTasks.length}
                    </p>
                    <p className="text-[10px] text-gray-500">Active</p>
                  </div>
                  <div className="text-center p-2 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-emerald-600">
                      {doneTasks.length}
                    </p>
                    <p className="text-[10px] text-gray-500">Done</p>
                  </div>
                  <div className="text-center p-2 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-primary-600">
                      {activePoints}
                    </p>
                    <p className="text-[10px] text-gray-500">Points</p>
                  </div>
                </div>

                {/* Workload bar */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-500">Workload</span>
                    <span
                      className="text-xs font-medium"
                      style={{ color: member.avatar_color }}
                    >
                      {activePoints} / {Math.round(member.capacity * 0.15)} pts
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min((activePoints / (member.capacity * 0.15)) * 100, 100)}%`,
                        backgroundColor: member.avatar_color,
                      }}
                    />
                  </div>
                </div>

                {/* Recent tasks */}
                {activeTasks.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Current Tasks
                    </p>
                    <div className="space-y-1.5">
                      {activeTasks.slice(0, 3).map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center gap-2 text-xs"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[task.status]?.dot}`}
                          />
                          <span className="text-gray-700 truncate flex-1">
                            {task.title}
                          </span>
                          <Badge color={PRIORITY_COLORS[task.priority]}>
                            {task.priority}
                          </Badge>
                        </div>
                      ))}
                      {activeTasks.length > 3 && (
                        <p className="text-[10px] text-gray-400">
                          +{activeTasks.length - 3} more
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Add Team Member"
      >
        <MemberForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
      <Modal
        isOpen={!!editItem}
        onClose={() => setEditItem(null)}
        title="Edit Team Member"
      >
        {editItem && (
          <MemberForm
            initial={editItem}
            onSubmit={handleUpdate}
            onCancel={() => setEditItem(null)}
          />
        )}
      </Modal>
    </div>
  );
}
