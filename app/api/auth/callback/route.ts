import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createAuthActions } from "@insforge/sdk/ssr";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("insforge_code");
  const errorParam = request.nextUrl.searchParams.get("error");

  if (errorParam) {
    console.error("OAuth provider error:", errorParam);
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const cookieStore = await cookies();
  const verifier = cookieStore.get("insforge-code-verifier")?.value;

  if (!code || !verifier) {
    console.error("Missing code or verifier", { code: !!code, verifier: !!verifier });
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const response = NextResponse.redirect(new URL("/dashboard", request.url));
  const auth = createAuthActions({
    requestCookies: request.cookies,
    responseCookies: response.cookies,
  });

  const { error } = await auth.exchangeOAuthCode(code, verifier);

  if (error) {
    console.error("OAuth exchange error:", error);
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  response.cookies.delete("insforge-code-verifier");
  return response;
}