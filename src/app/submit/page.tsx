import { SubmitIdeaForm } from "@/components/submit-idea-form";

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold tracking-tight">
        Post a startup idea
      </h1>
      <p className="mt-2 max-w-xl text-foreground/75">
        Everything below is public unless marked. Keep personal phone numbers out of
        the pitch; use the optional reach-out field for how people should contact you.
      </p>
      <div className="mt-10">
        <SubmitIdeaForm />
      </div>
    </div>
  );
}
