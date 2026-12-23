import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const candidate = searchParams.get("next") || "/app/onboarding";
  const next = candidate.startsWith("/") && !candidate.startsWith("//") ? candidate : "/app/onboarding";
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?message=confirmation-failed`);
}
