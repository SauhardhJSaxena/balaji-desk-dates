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

- Keep client configuration and content entries in dedicated data modules so calendar presentation remains independent of editable content.
- Share one root theme provider across dashboards so preference and popup themes stay consistent on navigation.
- Keep reminders in a separate RLS-locked table, reachable only after validating the existing encrypted Control session, so private agency notes never enter public calendar data.
- Save reminders explicitly with an updated-at concurrency check so another device cannot silently overwrite newer notes.
