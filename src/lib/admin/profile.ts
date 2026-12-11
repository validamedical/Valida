"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { AVATAR_BUCKET } from "@/lib/admin/avatar";
import { getStaff } from "@/lib/admin/staffSession";
import { createAdminClient } from "@/lib/supabase/admin";

export type ProfileState = { ok?: boolean; message?: string; fullName?: string; email?: string; title?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_BYTES = 1024 * 1024;

/** Each admin edits their own name, professional title and contact email. */
export async function updateProfile(_previous: ProfileState, formData: FormData): Promise<ProfileState> {
  const staff = await getStaff();
  if (!staff) return { message: "Your session has ended. Sign in again." };

  const fullName = String(formData.get("fullName") ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const title = String(formData.get("title") ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  if (!fullName) return { fullName, email, title, message: "Enter your name." };
  if (email && !EMAIL.test(email)) return { fullName, email, title, message: "Enter a valid email address, or leave it empty." };

  const { error } = await createAdminClient().from("staff").update({ full_name: fullName, email: email || null, title: title || null }).eq("user_id", staff.userId);
  if (error) {
    console.error("Profile update failed", error);
    return { fullName, email, title, message: "Your details couldn't be saved. Try again in a moment." };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, fullName, email, title, message: "Your details are saved." };
}

/** The image type from its first bytes, so a renamed file can't pass as a photo. */
function sniffImage(bytes: Uint8Array): { type: string; ext: string } | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return { type: "image/png", ext: "png" };
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { type: "image/webp", ext: "webp" };
  return null;
}

/** Save the signed-in admin's cropped profile photo (a small square image made in the browser). */
export async function updateAvatar(formData: FormData): Promise<ProfileState> {
  const staff = await getStaff();
  if (!staff) return { message: "Your session has ended. Sign in again." };

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { message: "Choose a photo first." };
  if (file.size > MAX_BYTES) return { message: "That photo is too large. Try a smaller image." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = sniffImage(bytes);
  if (!image) return { message: "Use a JPG, PNG or WebP photo." };

  const admin = createAdminClient();
  const { data: current } = await admin.from("staff").select("avatar_path").eq("user_id", staff.userId).maybeSingle();
  const path = `${staff.userId}/${randomUUID()}.${image.ext}`;
  const { error: uploadError } = await admin.storage.from(AVATAR_BUCKET).upload(path, bytes, { contentType: image.type, cacheControl: "31536000", upsert: false });
  if (uploadError) {
    console.error("Avatar upload failed", uploadError);
    return { message: "The photo couldn't be uploaded. Try again in a moment." };
  }
  const { error } = await admin.from("staff").update({ avatar_path: path }).eq("user_id", staff.userId);
  if (error) {
    console.error("Saving avatar failed", error);
    await admin.storage.from(AVATAR_BUCKET).remove([path]).catch(() => {});
    return { message: "The photo couldn't be saved. Try again in a moment." };
  }
  if (current?.avatar_path) await admin.storage.from(AVATAR_BUCKET).remove([current.avatar_path]).catch(() => {});

  revalidatePath("/admin", "layout");
  return { ok: true, message: "Your photo is updated." };
}

export async function removeAvatar(): Promise<ProfileState> {
  const staff = await getStaff();
  if (!staff) return { message: "Your session has ended. Sign in again." };
  const admin = createAdminClient();
  const { data: current } = await admin.from("staff").select("avatar_path").eq("user_id", staff.userId).maybeSingle();
  if (!current?.avatar_path) return { ok: true, message: "There's no photo to remove." };
  const { error } = await admin.from("staff").update({ avatar_path: null }).eq("user_id", staff.userId);
  if (error) return { message: "The photo couldn't be removed. Try again in a moment." };
  await admin.storage.from(AVATAR_BUCKET).remove([current.avatar_path]).catch(() => {});
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Your photo has been removed." };
}
