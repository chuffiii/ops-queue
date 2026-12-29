import { prisma } from "@/lib/prisma";
import { assignRequests } from "@/lib/assignment";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        const results = await assignRequests();

        let assignedCount = 0;
        const unassignedIds: string[] = [];

        for (const result of results) {
            await prisma.request.update({
                where: { id: result.id },
                data: {
                    agentID: result.agentID,
                    unassignedReason: result.unassignedReason,
                },
            });

            if (result.agentID) {
                assignedCount++;
            } else {
                unassignedIds.push(result.id);
            }
        }

        return NextResponse.json({ assignedCount, unassignedIds });

    } catch (error) {
        console.log(error);

        return NextResponse.json(
            { message: "Failed to assign requests" },
            { status: 500 }
        );
    }
}