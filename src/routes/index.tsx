import { useState } from 'react';
import { MatchSplash } from '@/arcade/components/MatchSplash';
import { WelcomeGate, gateSeen } from '@/arcade/components/WelcomeGate';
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
  return <ClientOnly fallback={<MatchSplash />}><Gated /></ClientOnly>;
}
/** the app loads underneath while the Word of the Day gate is showing, so entering is instant */
function Gated() {
  const [gate, setGate] = useState(() => !gateSeen() && !/[?&]nogate/.test(location.search));
  return <><Arcade />{gate && <WelcomeGate onEnter={() => setGate(false)} />}</>;
}
