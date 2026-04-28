import { redirect } from "next/navigation";

// `/research` is the canonical sidebar destination for the research hub.
// The hub itself lives at `/` so the homepage matches Messari's pattern.
export default function ResearchAlias() {
  redirect("/");
}
