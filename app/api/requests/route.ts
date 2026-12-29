import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";
import { requestSchema } from "@/lib/validation";

export async function GET() {
    try {
        const requests = await prisma.request.findMany({
            include: {
                assignedAgent: true,
            },
            orderBy: [
                { priority: "asc" },
                { createdAt: "asc" },
                { id: "asc" },
            ],
        });

        return NextResponse.json(requests);
    } catch (error) {

        console.log(error);

        return NextResponse.json(
            { message: "Failed to fetch agents" },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const result = requestSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                {
                    message: "Invalid request data",
                    errors: result.error.issues,
                },
                { status: 400 }
            );
        }

        const newRequest = await prisma.request.create({
            data: result.data,
        });

        return NextResponse.json(newRequest, {
            status: 201,
        });

    } catch (error) {

        console.log(error);

        return NextResponse.json(
            { message: "Failed to create request" },
            { status: 500 }
        );
    }
}