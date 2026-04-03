import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { IdeaRow, InterestSnippet } from "@/lib/types";

const PAGE_SIZE = 12;

export async function getLatestIdeas(limit: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ideas")
    .select(
      "id,title,summary,body,tags,contact_hint,status,created_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error(error);
    return [] as IdeaRow[];
  }
  return (data ?? []) as IdeaRow[];
}

export async function getIdeasPage(options: {
  page: number;
  tag?: string;
}) {
  const page = Math.max(1, options.page);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();
  let q = supabase
    .from("ideas")
    .select(
      "id,title,summary,body,tags,contact_hint,status,created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (options.tag?.trim()) {
    q = q.contains("tags", [options.tag.trim().toLowerCase()]);
  }

  const { data, error, count } = await q;

  if (error) {
    console.error(error);
    return { ideas: [] as IdeaRow[], total: 0, pageSize: PAGE_SIZE };
  }

  return {
    ideas: (data ?? []) as IdeaRow[],
    total: count ?? 0,
    pageSize: PAGE_SIZE,
  };
}

export async function getIdeaById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ideas")
    .select("id,title,summary,body,tags,contact_hint,status,created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return null;
  }
  return data as IdeaRow | null;
}

const SNIPPET_MAX = 160;

export async function getPublicInterestSnippets(
  ideaId: string,
): Promise<{ count: number; snippets: InterestSnippet[] }> {
  try {
    const admin = createAdminClient();
    const { count, error: countError } = await admin
      .from("interests")
      .select("*", { count: "exact", head: true })
      .eq("idea_id", ideaId);

    if (countError) {
      console.error(countError);
      return { count: 0, snippets: [] };
    }

    const { data, error } = await admin
      .from("interests")
      .select("id, role, message, created_at")
      .eq("idea_id", ideaId)
      .order("created_at", { ascending: false })
      .limit(8);

    if (error) {
      console.error(error);
      return { count: count ?? 0, snippets: [] };
    }

    const rows = data ?? [];
    const snippets: InterestSnippet[] = rows.map((r) => {
      const msg = String(r.message ?? "");
      const snippet =
        msg.length > SNIPPET_MAX ? `${msg.slice(0, SNIPPET_MAX)}…` : msg;
      return {
        id: r.id as string,
        role: r.role as string,
        message_snippet: snippet,
        created_at: r.created_at as string,
      };
    });

    return { count: count ?? rows.length, snippets };
  } catch {
    return { count: 0, snippets: [] };
  }
}
