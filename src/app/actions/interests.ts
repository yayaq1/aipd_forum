"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/rate-limit";
import { getRequestIp } from "@/lib/request-ip";

const interestSchema = z.object({
  idea_id: z.string().uuid(),
  role: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(1000),
  contact: z.string().trim().max(300).optional().nullable(),
  company: z.string().max(0),
});

export type InterestActionState =
  | { ok: true }
  | { ok: false; error: string };

export async function submitInterest(
  _prev: InterestActionState | null,
  formData: FormData,
): Promise<InterestActionState> {
  const company = String(formData.get("company") ?? "");
  if (company.length > 0) {
    return { ok: true };
  }

  const ip = await getRequestIp();
  if (!rateLimit(`interest:${ip}`, 10, 60_000)) {
    return { ok: false, error: "Too many messages. Try again soon." };
  }

  const contactRaw = formData.get("contact");
  const parsed = interestSchema.safeParse({
    idea_id: String(formData.get("idea_id") ?? ""),
    role: String(formData.get("role") ?? ""),
    message: String(formData.get("message") ?? ""),
    contact:
      contactRaw == null || String(contactRaw).trim() === ""
        ? null
        : String(contactRaw),
    company,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues.map((i) => i.message).join(" "),
    };
  }

  try {
    const admin = createAdminClient();

    const { data: idea } = await admin
      .from("ideas")
      .select("id")
      .eq("id", parsed.data.idea_id)
      .eq("status", "published")
      .maybeSingle();

    if (!idea) {
      return { ok: false, error: "This idea is not accepting interest anymore." };
    }

    const { error } = await admin.from("interests").insert({
      idea_id: parsed.data.idea_id,
      role: parsed.data.role,
      message: parsed.data.message,
      contact: parsed.data.contact || null,
    });

    if (error) {
      console.error(error);
      return { ok: false, error: "Could not save your message." };
    }

    revalidatePath(`/ideas/${parsed.data.idea_id}`);
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Server misconfigured: set SUPABASE_SERVICE_ROLE_KEY.",
    };
  }
}
