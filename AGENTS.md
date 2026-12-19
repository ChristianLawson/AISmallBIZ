# Project Guidance

## User Preferences

- Preserve current content, routes, visual design, loading splash, and SEO snapshots where possible.
- Keep brand colors close while meeting accessible contrast thresholds.
- Use no contractions, em dashes, or en dashes in changed site copy.
- Do not invent catalog contents or claim unverified audit success.

## Accepted Requirements

- Restore the broken site's usability and remove the reported error.

## Verified Commands

- **typecheck**: `pnpm typecheck`
- **fix**: `pnpm fix`
- **build**: `pnpm build`

## Learnings

- All three @font-face woff2 files are 35-byte stubs, so font preloads are omitted; a hero-image preload and three preconnects (icp-api.io, identity.internetcomputer.org, blob.caffeine.ai) are in index.html.
- manualChunks groups that include shared primitives (e.g. @radix-ui/react-dialog alongside cmdk) can hoist React into that chunk and make it an eager static import of the entry; keep shared primitives out of feature-specific chunk groups.
- The build emits 56 static HTML snapshots (extensionless route files plus nested index.html) and social-card.png; count extensionless files too when verifying snapshots.
- Entry chunk dropped from ~865KB to 574KB (~176KB gzip) by deferring InternetIdentityProvider out of main.tsx; the identity stack now sits in lazy useIdentityBridge/backend chunks.
- useAuth returns SIGNED_OUT_DEFAULTS instead of throwing when the context is absent, so Header/Home render the correct signed-out UI before the identity bridge mounts.
- useActor calls useInternetIdentity() internally and throws outside InternetIdentityProvider, so any actor-backed hook must be mounted inside the deferred provider subtree, not merely dynamically imported.
- Importing UserRole from @/types in an eagerly-loaded hook statically pulls @/backend (and the whole dfinity stack) into the entry chunk; mirror the enum as a local string union instead.
- Footer -> NewsletterForm -> @/backend was an eager leak on every route; lazy-loading Footer in Layout.tsx removed it from the entry chunk.
- manualChunks groups that include @caffeineai/core-infrastructure hoist React and core-infrastructure symbols into that chunk, making it a static (eager) import of the entry; keep shared primitives out of feature-specific chunk groups.
- useIpSubnet takes { enabled } (default false) so the api.ipify.org lookup no longer fires on homepage load; the hook has no importers and is opt-in.
- Heavy homepage widgets are gated on a requestIdleCallback flag with reserved-height placeholders (min-h-[9rem]/min-h-[7rem]) so the lazy swap causes no layout shift.
- The three @font-face families now point at the real self-hosted woff2 files (Lora for display, General Sans for body); the above-the-fold body face is preloaded and the decorative hero preload uses fetchpriority=low.
- A Vite build that fails with 'dist/index.html not found' in the closeBundle snapshot hook can be caused by a stale/empty dist/ directory; removing dist/ before building makes the build emit index.html and all 56 snapshots successfully.
- The initial homepage HTML already receives a build-time noscript fallback, but crawler visibility and the live response need verification.
- The project did not contain ai-catalog.json during initial discovery; only real, obtainable catalog resources should be corrected.
- The catalog address on the public site returned HTTP 200 text/html rather than JSON during this build; schema validation requires the actual catalog source.
- The homepage build output includes the hero, feature summary, and guide links within its initial HTML while retaining the splash, root, and bundle script.
- Static asset rules cache hashed bundles for a year and stable public assets for a week with revalidation; the HTML remains short-lived.
- Guide Markdown headings are normalized to H2 and H3 and share target IDs with the table of contents.
- The Something went wrong screen is TanStack Router's default error UI; the app now sets defaultErrorComponent and wraps the app, Footer and Home widgets in components/ErrorBoundary.tsx.
- Lazy chunks that call useActor must wait for the identity provider to commit; use lazyWithIdentity and whenIdentityReady from hooks/useAuth.tsx for actor-backed pages and widgets.
- AuthProvider now renders routed children and RoleResolver inside the deferred InternetIdentityProvider, so actor-backed hooks no longer throw outside the provider.
- mockBackend in src/frontend/src/mocks/backend.ts must implement every backendInterface method, including getApiDoc, after bindings regenerate.
- identityReady now resolves from IdentityMountMarker inside InternetIdentityProvider; lazyWithIdentity wraps loaded components in withIdentityGuard, which renders null outside the provider.
- loadIdentityBridge is retried once in AuthProvider before rejectIdentityReady; useProviderMounted and withIdentityGuard are exported from hooks/useAuth.tsx.
