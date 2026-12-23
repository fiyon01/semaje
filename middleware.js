import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
export async function middleware(request) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    if (request.nextUrl.pathname.startsWith("/app")) {
      const target = request.nextUrl.clone(); target.pathname = "/login";
      target.searchParams.set("message", "configure-supabase");
      return NextResponse.redirect(target);
    }
    return response;
  }
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (request.nextUrl.pathname.startsWith("/app") && !user) {
    const target = request.nextUrl.clone(); target.pathname = "/login";
    target.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(target);
  }
  if (user && ["/login", "/signup"].includes(request.nextUrl.pathname)) {
    const target = request.nextUrl.clone(); target.pathname = "/app"; target.search = "";
    return NextResponse.redirect(target);
  }
  return response;
}
export const config = { matcher: ["/app/:path*", "/login", "/signup"] };
