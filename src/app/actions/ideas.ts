"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/rate-limit";
import { getRequestIp } from "@/lib/request-ip";

const tagSchema = z
  .string()
  .max(40)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, "Use letters, numbers, and single hyphens");

const ideaSchema = z.object({
  title: z.string().trim().min(3).max(200),
  summary: z.string().trim().min(10).max(500),
  body: z.string().trim().min(20).max(8000),
  tagsRaw: z.string().max(500).optional(),
  contact_hint: z.string().trim().max(300).optional().nullable(),
  website: z.string().max(0), // honeypot: must be empty
});

function parseTags(raw: string | undefined): string[] {
  if (!raw?.trim()) return [];
  const parts = raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const out: string[] = [];
  for (const p of parts.slice(0, 12)) {
    const r = tagSchema.safeParse(p);
    if (r.success) out.push(r.data);
  }
  return out;
}

export type IdeaActionState =
  | { ok: true; id: string }
  | { ok: false; error: string };

export async function submitIdea(
  _prev: IdeaActionState | null,
  formData: FormData,
): Promise<IdeaActionState> {
  const website = String(formData.get("website") ?? "");
  if (website.length > 0) {
    return { ok: true, id: "00000000-0000-0000-0000-000000000000" };
  }

  const ip = await getRequestIp();
  if (!rateLimit(`idea:${ip}`, 5, 60_000)) {
    return { ok: false, error: "Too many submissions. Try again in a minute." };
  }

  const contactRaw = formData.get("contact_hint");
  const parsed = ideaSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    summary: String(formData.get("summary") ?? ""),
    body: String(formData.get("body") ?? ""),
    tagsRaw: String(formData.get("tags") ?? ""),
    contact_hint:
      contactRaw == null || String(contactRaw).trim() === ""
        ? null
        : String(contactRaw),
    website,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues.map((i) => i.message).join(" "),
    };
  }

  const tags = parseTags(parsed.data.tagsRaw);

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("ideas")
      .insert({
        title: parsed.data.title,
        summary: parsed.data.summary,
        body: parsed.data.body,
        tags,
        contact_hint: parsed.data.contact_hint || null,
        status: "published",
      })
      .select("id")
      .single();

    if (error) {
      console.error(error);
      return { ok: false, error: "Could not save idea. Check Supabase setup." };
    }

    revalidatePath("/");
    revalidatePath("/ideas");
    revalidatePath(`/ideas/${data.id}`);
    return { ok: true, id: data.id };
  } catch {
    return {
      ok: false,
      error: "Server misconfigured: set SUPABASE_SERVICE_ROLE_KEY.",
    };
  }
}
