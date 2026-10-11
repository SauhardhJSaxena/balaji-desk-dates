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
- Use one shared CreativeViewer for client creatives and Control draft previews, with react-zoom-pan-pinch for bounded image gestures, so sizing and zoom fixes stay consistent.
- Keep query validation in a shared schema and sending in a dedicated server function with a fixed recipient/template; leave sends blocked until managed email domain and recipient are configured to avoid fake acceptance.
- Use the shared BrandLockup for dashboard headers so the light backing and original logo proportions stay consistent across themes.
- Resolve logo asset pointers against the published Lovable asset origin and use display-sized WebP copies so external hosts need no asset proxy and download less.
- Keep signed private creative access, request contain-fit storage previews with original fallback, and load originals on zoom so quick opening never sacrifices original quality.
- Content loading and Control login fail loudly (error banner / 'not configured' reason) instead of returning empty data or 'incorrect password', so host misconfiguration is never mistaken for missing content or bad credentials.
- Calendar reads fall back to public read-only access when the admin key is missing, so external hosts (Vercel) can show content; all writes and Control still require the Lovable-hosted admin key.
