"use server";

import { redirect } from "next/navigation";
import { currentUserId } from "@project/auth";
import { CompleteProfile, completeProfile } from "@project/domain";

export type ProfileState = { error: { code: string; message: string } } | null;

// Server entry ritual (docs/specs/web.md): identity → validate → scoped write → redirect.
export async function saveName(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const userId = await currentUserId();
  if (!userId) redirect("/login");

  const parsed = CompleteProfile.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: { code: "VALIDATION", message: parsed.error.issues[0]?.message ?? "Invalid name" } };
  }

  try {
    await completeProfile(userId, parsed.data);
  } catch (error) {
    console.error(error);
    return { error: { code: "INTERNAL", message: "We couldn’t save your name. Try again." } };
  }
  redirect("/");
}
