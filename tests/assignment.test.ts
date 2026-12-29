import { beforeEach, expect, test, vi } from "vitest";
import { POST } from "../app/api/assign/route";

type Task = {
  id: string;
  skill: string;
  effortPoints: number;
  agentID: string | null;
  unassignedReason: string | null;
};

let tasks: Task[];
let agents: string[];

beforeEach(() => {
  agents = ["A1"];
  tasks = [
    { id: "R1", skill: "api", effortPoints: 2, agentID: null, unassignedReason: null },
  ];
});


vi.mock("@/lib/prisma", () => ({
  prisma: {
    agent: {
      findMany: ({ orderBy }: { orderBy: { id: string } }) => {
        const ids = orderBy?.id === "asc" ? [...agents].sort() : agents;
        return ids.map(id => ({
          id, skills: ["api"], capacity: 2,
          requests: tasks.filter(task => task.agentID === id),
        }));
      },
    },
    request: {
      findMany: ({ where }: { where: { agentID: null } }) =>
        tasks.filter(task => task.agentID === where.agentID),
      update: ({ where, data }: { where: { id: string }; data: Partial<Task> }) =>
        Object.assign(tasks.find(task => task.id === where.id)!, data),
    },
  },
}));

test("skill mismatch", async () => {
  tasks[0].skill = "security";
  await POST();
  expect(tasks[0].unassignedReason).toBe("no_matching_skill");
});

test("insufficient capacity", async () => {
  tasks[0].effortPoints = 3;
  await POST();
  expect(tasks[0].unassignedReason).toBe("no_capacity");
});

test("lowest agent ID wins a tie", async () => {
  agents = ["A2", "A1"];
  await POST();
  expect(tasks[0].agentID).toBe("A1");
});

test("running twice keeps the same assignments", async () => {
  tasks.push({ ...tasks[0], id: "R2" });
  const first = await POST();
  expect(await first.json()).toEqual({ assignedCount: 1, unassignedIds: ["R2"] });
  expect(tasks[0].agentID).toBe("A1");
  expect(tasks[1].unassignedReason).toBe("no_capacity");

  const saved = structuredClone(tasks);
  const second = await POST();
  expect(await second.json()).toEqual({ assignedCount: 0, unassignedIds: ["R2"] });
  expect(tasks).toEqual(saved);
});
