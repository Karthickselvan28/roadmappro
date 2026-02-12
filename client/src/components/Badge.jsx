import { formatLabel } from "../utils/constants";

export default function Badge({ color = {}, children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${color.bg || "bg-gray-100"} ${color.text || "text-gray-700"} ${className}`}
    >
      {color.dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${color.dot}`} />
      )}
      {typeof children === "string" ? formatLabel(children) : children}
    </span>
  );
}
