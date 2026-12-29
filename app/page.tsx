"use client";

import { useEffect, useState } from "react";

type Task = {
  id: string;
  title: string;
  priority: number;
  skill: string;
  effortPoints: number;
  assignedAgent: { name: string } | null;
  unassignedReason: string | null;
};

const selectClass = "rounded-md border border-gray-400 bg-white p-2 text-gray-900 scheme-light [&>option]:bg-white [&>option]:text-gray-900";

export default function Home() {
  const [requests, setRequests] = useState<Task[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");

  function getRequests() {
    return fetch("/api/requests")
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch requests");
        return res.json();
      })
      .then(data => {
        setRequests(data);
        setHasLoaded(true);
      })
      .catch(() => setMessage("Failed to fetch requests"));
  }

  useEffect(() => {
    getRequests();
  }, []);

  async function addRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);

    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: data.get("title"),
        priority: Number(data.get("priority")),
        skill: data.get("skill"),
        effortPoints: Number(data.get("effortPoints")),
      }),
    });

    if (res.ok) {
      form.reset();
      setMessage("Request added");
      await getRequests();
    } else {
      setMessage("Invalid request");
    }
  }

  async function assign() {
    setMessage("Assigning...");

    const res = await fetch("/api/assign", {
      method: "POST",
    });

    if (res.ok) {
      setMessage("");
      await getRequests();
    } else {
      setMessage("Assignment failed");
    }
  }

  const assignedCount = requests.filter(r => r.assignedAgent).length;
  const filtered = requests.filter((r) => {
    if (priority && r.priority !== Number(priority)) return false;
    if (status === "assigned" && !r.assignedAgent) return false;
    if (status === "unassigned" && r.assignedAgent) return false;

    return true;
  });

  return (
    <div className="min-h-dvh w-full bg-white text-gray-900 scheme-light">
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">QuickOps</h1>

      <form onSubmit={addRequest} className="flex flex-wrap gap-3">
        <input
          name="title"
          placeholder="Request title"
          className="border p-2"
          minLength={3}
          maxLength={120}
          required
        />

        <select name="priority" className={selectClass}>
          <option value="1">High</option>
          <option value="2">Medium</option>
          <option value="3">Low</option>
        </select>

        <select name="skill" className={selectClass}>
          <option value="api">API</option>
          <option value="ui">UI</option>
          <option value="data">Data</option>
          <option value="security">Security</option>
        </select>

        <input
          name="effortPoints"
          type="number"
          placeholder="Effort"
          min="1"
          max="5"
          required
          className="border p-2 w-24"
        />

        <button className="bg-blue-600 text-white p-2 rounded">
          Add Request
        </button>
      </form>

      <div className="flex flex-wrap gap-3">
        <select
          onChange={(e) => setPriority(e.target.value)}
          className={selectClass}
        >
          <option value="">All Priorities</option>
          <option value="1">High</option>
          <option value="2">Medium</option>
          <option value="3">Low</option>
        </select>

        <select
          onChange={(e) => setStatus(e.target.value)}
          className={selectClass}
        >
          <option value="">All Requests</option>
          <option value="assigned">Assigned</option>
          <option value="unassigned">Unassigned</option>
        </select>

        <button
          onClick={assign}
          className="bg-green-600 text-white p-2 rounded"
        >
          Run Assignment
        </button>
      </div>

      <div aria-live="polite">
        {hasLoaded && <p className="font-medium">
          Full queue: {assignedCount} assigned · {requests.length - assignedCount} unassigned
        </p>}
        {hasLoaded && (priority || status) && (
          <p>Showing {filtered.length} of {requests.length} requests</p>
        )}
        <p className="text-sm text-gray-600">{message}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border">
          <thead>
            <tr className="border-b">
              <th className="p-3">Title</th>
              <th>Priority</th>
              <th>Skill</th>
              <th>Effort</th>
              <th>Assignment</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="p-3">{r.title}</td>
                <td>{["High", "Medium", "Low"][r.priority - 1]}</td>
                <td>{r.skill}</td>
                <td>{r.effortPoints}</td>
                <td>
                  {r.assignedAgent?.name ||
                    r.unassignedReason?.replaceAll("_", " ") ||
                    "Pending"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
    </div>
  );
}
