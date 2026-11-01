# writedown

Creating the place for writing in all kind of different formats.

WriteDown stores documents in your browser's IndexedDB. Existing documents
previously saved in localStorage are imported automatically the first time the
app opens after this update. Use **New document** to create one, give it a title
in the editor, and choose a language. The main menu groups documents by language
and uses a distinct color for each language. Changes are saved automatically in
the current browser.

Cloud documents connect to `https://worker.writedown.workers.dev`, configured
with the public `writedown-api` meta tag in `web/index.html`. The Worker needs a
Cloudflare D1 database binding named `DB`. Users can create an account with an
email address and a password of at least 12 characters, then log in from the
app. Password hashes and cloud sessions are managed by the Worker; the frontend
stores only a short-lived session token in tab-scoped session storage. Cloud
saves are explicit; local documents remain available in IndexedDB.

The Worker currently allows CORS requests from all origins for testing, without
cookie credentials. This means any website can make browser requests to the
API; document routes still require the account's bearer token. Restrict CORS to
the production site and trusted development origins before treating the service
as production-ready. The Worker backend is kept locally and ignored by Git, so
redeploy that private backend after updating it. Live Server works on
`localhost` or `127.0.0.1`; do not open the page as a `file://` URL.

The Worker creates its D1 tables automatically on first use. Account
registration is open and does not currently include email verification,
password reset, or account recovery, so users should use a password they can
remember. Do not put Cloudflare Access in front of the Worker API routes.

Cloud accounts start with 10 document slots. Ad-based slot rewards are disabled
until a rewarded-ad provider with signed server-side verification callbacks is
configured. A browser event or client request alone is never accepted as proof
of a completed ad.

Password hashes use PBKDF2-SHA-256 with 10,000 iterations so account
registration and login can run within the CPU budget of Cloudflare Workers
Free. This is a lower work factor than recommended for a production password
service; use long, unique passwords and increase the Worker's CPU limit before
raising the iteration count. See [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/).
