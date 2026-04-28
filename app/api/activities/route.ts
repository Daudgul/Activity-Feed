import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Activity } from "@/models/Activity";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const url = new URL(req.url);
    const search = url.searchParams;

    const tenantId = req.headers.get("x-tenant-id");
    if (!tenantId) {
      return NextResponse.json(
        { error: "Tenant ID required" },
        { status: 400 },
      );
    }

    const limit = Math.max(
      1,
      Math.min(100, parseInt(search.get("limit") || "20", 10)),
    );
    const cursor = search.get("cursor");

    const query: any = { tenantId };
    if (cursor) {
      query.createdAt = { $lt: new Date(cursor) };
    }

    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const nextCursor =
      activities.length === limit
        ? activities[activities.length - 1].createdAt
        : null;

    return NextResponse.json({ activities, nextCursor });
  } catch (err) {
    console.error("GET /api/activities error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
export async function POST(req: NextRequest) {
  try {
    await connectToDatabase(); 

    let body: any = null;
    try {
      body = await req.json();
    } catch (e) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const tenantId = req.headers.get("x-tenant-id") || "default_tenant";
    const { actorName, type, entityId, metadata, actorId } = body ?? {};

    if (!actorName || !type || !entityId) {
      return NextResponse.json(
        { error: "Missing required fields: actorName, type, entityId" },
        { status: 400 },
      );
    }

    const newActivity = await Activity.create({
      tenantId,
      actorId: actorId || "user_unknown", 
      actorName,
      type,
      entityId,
      metadata: metadata ?? {},
      createdAt: new Date(),
    });

    return NextResponse.json(newActivity, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/activities error:", err);
    return NextResponse.json(
      { error: err.message || "Server error" },
      { status: 500 },
    );
  }
}
