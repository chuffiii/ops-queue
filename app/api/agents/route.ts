import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const agents = await prisma.agent.findMany();
    return NextResponse.json(agents);
  } catch (error) {

    console.log(error);

    return NextResponse.json(
      { message: "Failed to fetch agents" },
      { status: 500 }
    );
  }
}