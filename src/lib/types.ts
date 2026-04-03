export type IdeaRow = {
  id: string;
  title: string;
  summary: string;
  body: string;
  tags: string[];
  contact_hint: string | null;
  status: "published" | "hidden";
  created_at: string;
};

export type InterestSnippet = {
  id: string;
  role: string;
  message_snippet: string;
  created_at: string;
};
