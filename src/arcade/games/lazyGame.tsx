/* A game that is downloaded only when a student opens it (audit D1).
   While it loads: a short message. If the download fails (school Wi-Fi): a "Try again" button, not a crash. */
import {
  Component,
  Suspense,
  lazy,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import type { GameCtx } from "./types";
import { CuteLoader } from '../components/CuteLoader';

type Game = ComponentType<{ ctx: GameCtx }>;
const isLoadError = (e: unknown) =>
  /dynamically imported module|Importing a module script failed|Failed to fetch|Load failed|ChunkLoadError|Unable to preload CSS/i.test(
    String((e as { message?: string } | null)?.message || e || ""),
  );

class LoadCatch extends Component<
  { onRetry: () => void; children: ReactNode },
  { error: unknown }
> {
  override state: { error: unknown } = { error: null };
  static getDerivedStateFromError(error: unknown) {
    return { error };
  }
  override render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (!isLoadError(error))
      throw error; /* a real bug: let the app's own error screen report it */
    return (
      <div className="u-center" role="alert">
        <p className="u-msg">
          This game did not load. Check the internet.{" "}
          <span lang="ja">ゲームを よみこめませんでした。</span>
        </p>
        <button className="u-btn u-main" onClick={this.props.onRetry}>
          Try again <span lang="ja">もういちど</span>
        </button>
      </div>
    );
  }
}

export function lazyGame(
  load: () => Promise<Game>,
  /* 10 Dec 2026: a game with its own clay icon shows it from the start, instead of the general 🎮 icon and then its own */
  look: { icon?: string; emoji?: string; label?: string; ja?: string } = {},
): (p: { ctx: GameCtx }) => ReactNode {
  const make = () => lazy(() => load().then((c) => ({ default: c })));
  let Comp = make();
  return function LazyGame(p: { ctx: GameCtx }) {
    const [n, setN] = useState(0);
    return (
      <LoadCatch
        key={n}
        onRetry={() => {
          Comp = make();
          setN((x) => x + 1);
        }}
      >
        <Suspense
          fallback={
            <CuteLoader icon={(look.icon || 'game') as any} emoji={look.emoji || '🎮'} label={look.label || 'Getting the game ready…'} ja={look.ja || 'ゲームを じゅんびちゅう…'} />
          }
        >
          <Comp ctx={p.ctx} />
        </Suspense>
      </LoadCatch>
    );
  };
}
