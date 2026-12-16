# Gaming AI Studio — AI backend setup

The GitHub Pages site is static. Keep the OpenAI API key on a server, never in index.html.

## Deploy the backend (Cloudflare Workers)
1. Create a Cloudflare account and a new Worker.
2. Paste the contents of `worker.js` into the Worker editor and deploy.
3. In Worker **Settings → Variables and Secrets**, add a secret named `OPENAI_API_KEY` containing your OpenAI API key.
4. Redeploy if prompted. Your Worker URL should look like `https://your-worker.workers.dev`.
5. Open Gaming AI Studio → Settings, paste that Worker URL into **آدرس بک‌اند هوش مصنوعی**, save, then test the connection.\n6. In Cloudflare, add a rate-limiting rule for this Worker hostname and `/api/ai` (for example, start with a low per-IP request limit) to reduce unwanted API usage. Review usage and billing alerts in your OpenAI account.

The API endpoint is `/api/ai`. It supports AI content packages and browser-side extraction of up to five representative video frames for visual analysis. The full video is not uploaded.

## Notes
- OpenAI API usage is billed separately according to your API account and model pricing. ChatGPT subscriptions do not include API credits.
- Do not commit API keys or paste them into the website.
- Browser requests are restricted to the exact GitHub Pages origin. CORS is not authentication; configure Cloudflare rate limiting and monitor API usage to reduce abuse.
