import { useState, useEffect } from "react";
import { Target, Info } from "lucide-react";
import { api } from "../utils/api";
import {
  CATEGORY_COLORS,
  STATUS_COLORS,
  formatLabel,
} from "../utils/constants";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";

const QUADRANT_LABELS = {
  "top-left": {
    title: "Quick Wins",
    subtitle: "High Impact, Low Effort",
    color: "bg-emerald-500",
    textColor: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
  },
  "top-right": {
    title: "Major Projects",
    subtitle: "High Impact, High Effort",
    color: "bg-blue-500",
    textColor: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  "bottom-left": {
    title: "Fill-Ins",
    subtitle: "Low Impact, Low Effort",
    color: "bg-amber-500",
    textColor: "text-amber-700",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
  },
  "bottom-right": {
    title: "Avoid",
    subtitle: "Low Impact, High Effort",
    color: "bg-red-500",
    textColor: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
  },
};

function MatrixDot({ item, maxImpact = 5, maxEffort = 5 }) {
  // Position: effort on X (left=low, right=high), impact on Y (bottom=low, top=high)
  const x = ((item.effort - 0.5) / maxEffort) * 100;
  const y = (1 - (item.impact - 0.5) / maxImpact) * 100;

  return (
    <div
      className="absolute w-10 h-10 -ml-5 -mt-5 group z-10 cursor-pointer"
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <div
        className="w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-[9px] font-bold transition-transform hover:scale-125"
        style={{ backgroundColor: item.assignee_color || "#6366f1" }}
        title={item.title}
      >
        {item.title.substring(0, 2).toUpperCase()}
      </div>
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 bg-gray-900 text-white rounded-xl p-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
        <p className="font-semibold mb-1">{item.title}</p>
        <div className="flex items-center gap-2 mb-1">
          <Badge color={CATEGORY_COLORS[item.category]}>{item.category}</Badge>
          <Badge color={STATUS_COLORS[item.status]}>{item.status}</Badge>
        </div>
        <div className="grid grid-cols-3 gap-1 mt-2 text-[10px] text-gray-300">
          <span>
            Impact: <span className="text-white font-bold">{item.impact}</span>
          </span>
          <span>
            Effort: <span className="text-white font-bold">{item.effort}</span>
          </span>
          <span>
            Score:{" "}
            <span className="text-white font-bold">
              {item.priority_score?.toFixed(1)}
            </span>
          </span>
        </div>
        {item.assignee_name && (
          <p className="text-gray-400 mt-1">Assigned: {item.assignee_name}</p>
        )}
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 bg-gray-900 rotate-45" />
      </div>
    </div>
  );
}

export default function Prioritize() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuadrant, setSelectedQuadrant] = useState(null);

  useEffect(() => {
    api
      .getRoadmap()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );

  // Classify items into quadrants
  const classify = (item) => {
    if (item.impact >= 3 && item.effort <= 3) return "top-left";
    if (item.impact >= 3 && item.effort > 3) return "top-right";
    if (item.impact < 3 && item.effort <= 3) return "bottom-left";
    return "bottom-right";
  };

  const quadrants = {
    "top-left": [],
    "top-right": [],
    "bottom-left": [],
    "bottom-right": [],
  };
  items.forEach((item) => {
    const q = classify(item);
    quadrants[q].push(item);
  });

  // Ranked list
  const ranked = [...items].sort((a, b) => b.priority_score - a.priority_score);

  return (
    <div className="space-y-6 animate-slide-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Prioritization Matrix
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Visualize impact vs effort to make data-driven prioritization
          decisions
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No items to prioritize"
          description="Add roadmap items first, then use this matrix to prioritize them."
        />
      ) : (
        <>
          {/* Impact vs Effort Matrix */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-4 h-4 text-primary-500" /> Impact vs Effort
              Matrix
            </h3>

            <div className="relative" style={{ height: "500px" }}>
              {/* Quadrant backgrounds */}
              <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 rounded-xl overflow-hidden">
                <div
                  className={`${QUADRANT_LABELS["top-left"].bgColor} border-r border-b ${QUADRANT_LABELS["top-left"].borderColor} p-3 relative`}
                >
                  <span
                    className={`text-xs font-semibold ${QUADRANT_LABELS["top-left"].textColor}`}
                  >
                    {QUADRANT_LABELS["top-left"].title}
                  </span>
                  <span className="block text-[10px] text-gray-400 mt-0.5">
                    {QUADRANT_LABELS["top-left"].subtitle}
                  </span>
                </div>
                <div
                  className={`${QUADRANT_LABELS["top-right"].bgColor} border-b ${QUADRANT_LABELS["top-right"].borderColor} p-3`}
                >
                  <span
                    className={`text-xs font-semibold ${QUADRANT_LABELS["top-right"].textColor}`}
                  >
                    {QUADRANT_LABELS["top-right"].title}
                  </span>
                  <span className="block text-[10px] text-gray-400 mt-0.5">
                    {QUADRANT_LABELS["top-right"].subtitle}
                  </span>
                </div>
                <div
                  className={`${QUADRANT_LABELS["bottom-left"].bgColor} border-r ${QUADRANT_LABELS["bottom-left"].borderColor} p-3`}
                >
                  <span
                    className={`text-xs font-semibold ${QUADRANT_LABELS["bottom-left"].textColor}`}
                  >
                    {QUADRANT_LABELS["bottom-left"].title}
                  </span>
                  <span className="block text-[10px] text-gray-400 mt-0.5">
                    {QUADRANT_LABELS["bottom-left"].subtitle}
                  </span>
                </div>
                <div
                  className={`${QUADRANT_LABELS["bottom-right"].bgColor} ${QUADRANT_LABELS["bottom-right"].borderColor} p-3`}
                >
                  <span
                    className={`text-xs font-semibold ${QUADRANT_LABELS["bottom-right"].textColor}`}
                  >
                    {QUADRANT_LABELS["bottom-right"].title}
                  </span>
                  <span className="block text-[10px] text-gray-400 mt-0.5">
                    {QUADRANT_LABELS["bottom-right"].subtitle}
                  </span>
                </div>
              </div>

              {/* Axis labels */}
              <div className="absolute -left-0 top-1/2 -translate-y-1/2 -rotate-90 text-xs font-medium text-gray-400 tracking-wider">
                IMPACT
              </div>
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-6 text-xs font-medium text-gray-400 tracking-wider">
                EFFORT
              </div>

              {/* Items plotted */}
              <div className="absolute inset-0">
                {items.map((item) => (
                  <MatrixDot key={item.id} item={item} />
                ))}
              </div>
            </div>
          </div>

          {/* Quadrant Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(QUADRANT_LABELS).map(([key, label]) => (
              <div
                key={key}
                className={`rounded-xl border p-4 cursor-pointer transition-all ${
                  selectedQuadrant === key
                    ? `${label.bgColor} ${label.borderColor} shadow-md`
                    : "bg-white border-gray-200 hover:shadow-md"
                }`}
                onClick={() =>
                  setSelectedQuadrant(selectedQuadrant === key ? null : key)
                }
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`w-3 h-3 rounded-full ${label.color}`} />
                  <h4 className="text-sm font-semibold text-gray-900">
                    {label.title}
                  </h4>
                </div>
                <p className="text-xs text-gray-500 mb-3">{label.subtitle}</p>
                <div className="text-2xl font-bold text-gray-900">
                  {quadrants[key].length}
                </div>
                <p className="text-xs text-gray-400">items</p>
              </div>
            ))}
          </div>

          {/* Priority Ranked List */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Priority Ranking{" "}
              {selectedQuadrant &&
                `— ${QUADRANT_LABELS[selectedQuadrant].title}`}
            </h3>
            <div className="space-y-2">
              {(selectedQuadrant
                ? quadrants[selectedQuadrant].sort(
                    (a, b) => b.priority_score - a.priority_score,
                  )
                : ranked
              ).map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      idx < 3
                        ? "bg-primary-100 text-primary-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900 truncate">
                        {item.title}
                      </span>
                      <Badge color={CATEGORY_COLORS[item.category]}>
                        {item.category}
                      </Badge>
                      <Badge color={STATUS_COLORS[item.status]}>
                        {item.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span>Impact: {item.impact}</span>
                      <span>Effort: {item.effort}</span>
                      <span>Complexity: {item.complexity}</span>
                      {item.assignee_name && (
                        <span>→ {item.assignee_name}</span>
                      )}
                    </div>
                  </div>
                  <div
                    className={`text-lg font-bold ${
                      item.priority_score >= 1.5
                        ? "text-emerald-600"
                        : item.priority_score >= 1
                          ? "text-amber-600"
                          : "text-red-600"
                    }`}
                  >
                    {item.priority_score?.toFixed(1)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-start gap-2 text-sm text-gray-600">
              <Info className="w-4 h-4 mt-0.5 shrink-0 text-primary-500" />
              <div>
                <p className="font-medium text-gray-800">
                  How Priority Score Works
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Priority Score = Impact / ((Effort + Complexity) / 2). Higher
                  scores indicate better value-for-effort. Items with scores
                  above 1.5 are considered high-priority quick wins.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
