import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import Arcade from "@/arcade/Arcade";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Renjith’s Learning Hub — English Learning Games" },
    { name: "description", content: "English learning games, grade cartridges, and daily challenges for Japanese classrooms." },
    { property: "og:title", content: "Renjith’s Learning Hub — English Learning Games" },
    { property: "og:description", content: "English learning games and daily challenges for Japanese classrooms." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Index() {
  return <ClientOnly fallback={<p role="status" style={{ textAlign: "center", padding: "3rem 1rem", opacity: 0.6, fontWeight: 700 }}>Loading… 読み込み中</p>}><Arcade /></ClientOnly>;
}
