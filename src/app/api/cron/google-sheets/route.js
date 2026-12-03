import { NextResponse } from "next/server";
import { syncPendingGoogleSheets } from "@/server/utils/googleSheetsWorker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }
  }

  await syncPendingGoogleSheets({ maxWaitMs: 50000 });

  return NextResponse.json({
    success: true,
    syncedAt: new Date().toISOString(),
  });
}
