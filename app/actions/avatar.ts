"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@insforge/sdk/ssr";
import { runs } from "@trigger.dev/sdk/v3";

const insforgeConfig = {
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY!,
};

// Check the status of a Trigger.dev run
export async function getRunStatus(runId: string) {
  try {
    const run = await runs.retrieve(runId);
    return {
      status: run.status,
      output: run.output as { avatarId: string; preview16x9Url: string; preview9x16Url: string } | undefined,
      error: null,
    };
  } catch (err: any) {
    return { status: "FAILED", output: undefined, error: err.message };
  }
}

// Upload user image to InsForge storage and return the public URL
export async function uploadAvatarSourceImage(formData: FormData) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const file = formData.get("file") as File;
  if (!file) return { error: "No file provided" };

  const { data, error } = await insforge.storage.from("avatars").uploadAuto(file);
  if (error || !data) return { error: error?.message || "Upload failed" };

  return { url: data.url, key: data.key };
}

// Fetch user's custom avatars
export async function getUserAvatars(userId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await insforge.database
    .from("avatars")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  if (error) return { avatars: [], error: error.message };
  return { avatars: data || [], error: null };
}

// Delete an avatar
export async function deleteAvatar(avatarId: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { error } = await insforge.database
    .from("avatars")
    .delete()
    .eq("id", avatarId);

  if (error) return { error: error.message };
  return { error: null };
}

// Save a default avatar to the user's custom avatars list
export async function createAvatarFromDefault(userId: string, avatarName: string, style: string, imageUrl: string) {
  const cookieStore = await cookies();
  const insforge = createServerClient({ ...insforgeConfig, cookies: cookieStore });

  const { data, error } = await insforge.database
    .from("avatars")
    .insert([{
      user_id: userId,
      name: avatarName,
      style: style.toLowerCase(),
      preview_16x9_url: imageUrl,
      preview_9x16_url: imageUrl,
      status: "completed",
    }])
    .select()
    .single();

  if (error) return { error: error.message };
  return { avatar: data, error: null };
}