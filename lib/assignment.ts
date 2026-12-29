import { prisma } from "@/lib/prisma";

export async function assignRequests() {
    const agents = await prisma.agent.findMany({
        orderBy: { id: "asc" },
        include: { requests: true },
    });

    const requests = await prisma.request.findMany({
        where: { agentID: null },
        orderBy: [
            { priority: "asc" },
            { createdAt: "asc" },
            { id: "asc" },
        ],
    });

    for (const agent of agents) {
        for (const request of agent.requests) {
            agent.capacity -= request.effortPoints;
        }
    }

    const results = [];

    for (const request of requests) {
        const skilledAgents = agents.filter(agent =>
            agent.skills.includes(request.skill)
        );

        const availableAgents = skilledAgents.filter(agent =>
            agent.capacity >= request.effortPoints
        );

        availableAgents.sort((a, b) => b.capacity - a.capacity);

        const bestAgent = availableAgents[0];

        if (bestAgent) {
            bestAgent.capacity -= request.effortPoints;
        }

        results.push({
            id: request.id,
            agentID: bestAgent?.id ?? null,
            unassignedReason: bestAgent
                ? null
                : skilledAgents.length === 0
                    ? "no_matching_skill"
                    : "no_capacity",
        });
    }

    return results;
}