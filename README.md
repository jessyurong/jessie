<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/ad4ea64b-88e7-4a2a-b3a1-1fa1a6daccb9

## Run Locally

**Prerequisites:** Node.js 20 or newer (`@google/genai` requires it, and Vercel
uses the version declared in `package.json` → `engines`).

1. Install dependencies:
   `npm install`
2. Set `GEMINI_API_KEY` in `.env.local` (copy `.env.example`). This is read by the
   Express proxy in `server.ts` and never reaches the browser bundle.
3. Start the AI proxy:
   `npm run server`  (terminal 1 — keeps the API key server-side)
4. Start the site:
   `npm run dev`  (terminal 2 — http://localhost:3000)

Vite proxies `/api/*` to the Express server on port 3001.

## Deploy on Vercel (recommended)

No Express server needed — `api/mascot-chat.ts` is a serverless function.

1. In **Vercel → Project → Settings → Environment Variables**, add exactly:
   - Name: `GEMINI_API_KEY`
   - Value: your Gemini API key
2. **Redeploy** (Vercel does not apply new env vars to existing deployments).
3. That's it. The site calls `/api/mascot-chat`, the function reads the key
   server-side, and the key is **never** exposed in the browser bundle.

Only use `VITE_GEMINI_API_KEY` if you are deploying a purely static build with
no `/api` functions — and remember Vite embeds that value in the client JS.

## Talk to JESSiE-BOT

- **Tap and hold** the robot (mouse, touch, or Enter/Space when focused) and
  speak. The browser records your voice and Gemini transcribes + answers in one
  request. MediaRecorder is used everywhere it exists; the Web Speech API is a
  fallback for older browsers.
- Your question appears as a **chat bubble**, then Gemini's reply appears in the
  same bubble thread.
- The reply is **spoken out loud in a clear, natural voice** with sound-wave
  bars near the head. (The old low-pitched robot voice was replaced by a natural
  voice so answers are easier to understand.)
- On a phone, the microphone only works over **HTTPS** (or localhost). A plain
  LAN address such as `http://192.168.x.x:3000` cannot access the mic — test on
  the Vercel deployment or through an HTTPS tunnel.
- The Gemini key is resolved in this order:
  1. `POST /api/mascot-chat` → Express proxy using server-side `GEMINI_API_KEY`
  2. `VITE_GEMINI_API_KEY` → optional browser-side fallback for static-only deploys

> Note: a purely static deploy (no Express proxy) needs `VITE_GEMINI_API_KEY` set
> at build time. Be aware that Vite embeds `VITE_` variables in the client bundle.

## Troubleshooting the mascot chat

If the robot says "Something went wrong...", the chat request failed. The
message shown in the chat bubble now contains the real reason (missing API key,
429 rate limit, missing route, etc.) instead of hiding it behind a generic
error. Check, in order:

1. Open `https://<your-site>/api/health`. Expect `{"ok":true}`. A **404** means
   the deployed build predates `api/health.ts` — redeploy the latest commit.
   A **500** with `FUNCTION_INVOCATION_FAILED` means the function crashed while
   loading; make sure `package.json` → `engines.node` is `>=20` and that the
   latest commit (with the crash-proof handler) is deployed.
2. In Vercel → Project → Settings → Environment Variables, confirm
   `GEMINI_API_KEY` exists for **Production**, then **Redeploy**. Vercel does
   not apply new env vars to an existing deployment.
3. Run the smoke test. It checks health, text chat, and audio chat:
   ```sh
   BASE_URL=https://<your-site> npm run smoke
   ```
   For local development, start `npm run server` first and use
   `BASE_URL=http://localhost:3001 npm run smoke`.
4. Check Vercel → Functions → `/api/mascot-chat` → Logs for the raw Gemini
   error. The server logs the full error; the client only receives a short,
   user-safe explanation.

On iPhone, the microphone only works over HTTPS. A plain `http://192.168.x.x`
address will show a mic permission error before any API call is made.
