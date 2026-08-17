import { useEffect, useState } from "react";
import { fetchRuns } from "../lib/api";
import type { Run } from "../types";

const STATUS_COLOR: Record<string, string> = {
  pending: "text-gray-400",
  running: "text-blue-500",
  done:    "text-green-600",
  failed:  "text-red-500",
};

interface Props {
  refreshKey: number;
}

export function RunHistory({ refreshKey }: Props) {
  const [runs, setRuns] = useState<Run[]>([]);

  useEffect(() => {
    fetchRuns(20).then(setRuns).catch(() => {});
  }, [refreshKey]);

  if (!runs.length) {
    return <p className="text-sm text-gray-400 text-center py-4">No runs yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b text-gray-500 text-xs uppercase tracking-wide">
            <th className="py-2 pr-4">Query</th>
            <th className="py-2 pr-4">Status</th>
            <th className="py-2 pr-4">Confidence</th>
            <th className="py-2">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {runs.map((r) => (
            <tr key={r.id} className="hover:bg-gray-50">
              <td className="py-2 pr-4 max-w-xs truncate text-gray-700">{r.query}</td>
              <td className={`py-2 pr-4 font-medium ${STATUS_COLOR[r.status]}`}>
                {r.status}
              </td>
              <td className="py-2 pr-4 text-gray-600">
                {r.confidence != null ? `${(r.confidence * 100).toFixed(0)}%` : "—"}
              </td>
              <td className="py-2 text-gray-400">
                {new Date(r.created_at).toLocaleTimeString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
