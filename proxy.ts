import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@insforge/sdk/ssr/middleware";

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  await updateSession({
    baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
    anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
    requestCookies: {
      get: (name) => request.cookies.get(name),
      set: (name: any, value?: any, options?: any) => {
        if (typeof name === "string") {
          request.cookies.set({ name, value, ...options });
        } else {
          request.cookies.set(name);
        }
      },
      delete: (name: any) => {
        request
          .cookies
          .delete(typeof name === "string" ? name : name.name);
      },
    },
    responseCookies: {
      get: (name) => response.cookies.get(name),
      set: (name: any, value?: any, options?: any) => {
        if (typeof name === "string") {
          response.cookies.set({ name, value, ...options });
        } else {
          response.cookies.set(name);
        }
      },
      delete: (name: any) => {
        response
          .cookies
          .delete(typeof name === "string" ? name : name.name);
      },
    },
  });

  const hasSession = request.cookies.has("insforge_access_token");
  const path = request.nextUrl.pathname;

  if (path.startsWith("/dashboard") && !hasSession) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  if (path.startsWith("/sign-in") && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};