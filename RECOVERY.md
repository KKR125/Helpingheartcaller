# Recovery notes

This branch restores the last READY HelpingHeart Caller deployment snapshot from Vercel.

- Source deployment: `dpl_GdVh15yGk37GssPpSdKydRPwgbRd`
- Original URL: `https://helpingheart-caller-k4heirylt-my-ai-s-and-projects.vercel.app`
- Frontend: original deployed HTML, CSS, Next.js runtime chunks, and page bundle recovered from the live deployment.
- API continuity: `/api/*` is temporarily rewritten to the original deployment so existing Neon-backed API routes remain available while Phase D source is reconstructed and tested.
- Production: unchanged. This is a recovery/preview branch only.

The original Vercel upload did not contain Git metadata. The deployment file API truncates large source-file payloads, so the browser-served production assets were recovered directly instead. API routes will be migrated into this repository after their contracts and existing database schema are verified.
