import { NextResponse } from "next/server";
import { getAwsRegion, getDynamoTableName } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    brand: "GVR Gold & Silver",
    region: getAwsRegion(),
    table: getDynamoTableName(),
    timestamp: new Date().toISOString(),
  });
}

