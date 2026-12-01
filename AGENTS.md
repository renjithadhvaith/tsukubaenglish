<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Mount Unit Arcade directly from the index route behind ClientOnly; its existing hash navigation, storage, and randomized games require browser rendering, and App.tsx is not the TanStack entry point.
- Use requiredAt for game-array entries whose existence is guaranteed by game setup; retain strict compiler checks and explicit guards for optional entries.
- Fall back to device-local locks only when the cloud client cannot initialize; cloud request failures must not replace existing classroom locks with default local codes.
- App browser connections and bearer attachment use the lazy app-owned client in src/lib/appSupabase.ts, not generated clients; this keeps the external connection independent of managed environment bindings and SSR storage access.
- Local teacher credentials store a hash with validated digit-count metadata; unversioned hashes reset because their original code length cannot be established.
