import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = (searchParams.get("name") ?? "").trim().toLowerCase();
  if (!name) {
    return NextResponse.json({ suggestedTime: "08:00", reason: "Morning with breakfast" });
  }

  let suggestedTime = "08:00";
  let reason = "With breakfast";

  if (name.includes("vitamin d") || name.includes("d3")) {
    suggestedTime = "08:00";
    reason = "With breakfast for fat absorption";
  } else if (name.includes("magnesium")) {
    suggestedTime = "21:00";
    reason = "1–2 hours before bed for sleep";
  } else if (name.includes("iron")) {
    suggestedTime = "07:00";
    reason = "Empty stomach or with vitamin C";
  } else if (name.includes("omega") || name.includes("fish oil") || name.includes("dha") || name.includes("epa")) {
    suggestedTime = "08:00";
    reason = "With a meal for fat absorption";
  } else if (name.includes("b12") || name.includes("b complex") || name.includes("vitamin b")) {
    suggestedTime = "08:00";
    reason = "Morning with breakfast for energy";
  } else if (name.includes("melatonin")) {
    suggestedTime = "21:00";
    reason = "30–60 min before bed";
  } else if (name.includes("probiotic")) {
    suggestedTime = "07:00";
    reason = "Morning on empty stomach";
  } else if (name.includes("zinc")) {
    suggestedTime = "08:00";
    reason = "With food; separate from calcium/iron";
  } else if (name.includes("vitamin c") || name.includes("ascorbic")) {
    suggestedTime = "08:00";
    reason = "With food to reduce upset";
  } else if (name.includes("coq10") || name.includes("coenzyme")) {
    suggestedTime = "08:00";
    reason = "With fatty meal";
  } else if (name.includes("multivitamin")) {
    suggestedTime = "08:00";
    reason = "With breakfast";
  }

  return NextResponse.json({ suggestedTime, reason });
}
