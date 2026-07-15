"use server";

import { cookies } from "next/headers";
import { createAuthActions, createServerClient } from "@insforge/sdk/ssr";
import { redirect } from "next/navigation";

const insforgeConfig = {
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
};

export async function getUserAction() {
  const cookieStore = await cookies();
  const insforge = createServerClient({
    ...insforgeConfig,
    cookies: cookieStore,
  });
  const { data } = await insforge.auth.getCurrentUser();
  return data?.user ?? null;
}

export async function signInWithPasswordAction(email: string, password: string) {
  const cookieStore = await cookies();
  const auth = createAuthActions({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

export async function signUpAction(email: string, password: string) {
  const cookieStore = await cookies();
  const auth = createAuthActions({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await auth.signUp({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

export async function signInWithOAuthAction(provider: string, origin: string) {
  const cookieStore = await cookies();
  const auth = createAuthActions({ ...insforgeConfig, cookies: cookieStore });
  
  const { data, error } = await auth.signInWithOAuth(provider as any, {
    redirectTo: `${origin}/api/auth/callback`,
    skipBrowserRedirect: true,
  });

  if (error || !data?.url) {
    throw new Error(error?.message || "Failed to start OAuth");
  }

  if (data.codeVerifier) {
    cookieStore.set("insforge-code-verifier", data.codeVerifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 5,
    });
  }

  redirect(data.url);
}

export async function signOutAction() {
  const cookieStore = await cookies();
  const auth = createAuthActions({ ...insforgeConfig, cookies: cookieStore });
  await auth.signOut();
  
  redirect("/sign-in");
}