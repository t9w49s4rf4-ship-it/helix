# HELIX v3 — Engineer Your Evolution
## PWA + Full Deployment Guide

---

## Project Structure

```
helix/
├── public/
│   ├── manifest.json        ← PWA manifest (name, icons, shortcuts)
│   ├── sw.js                ← Service worker (offline, caching, push)
│   └── icons/
│       ├── icon-72.png
│       ├── icon-96.png
│       ├── icon-128.png
│       ├── icon-144.png
│       ├── icon-152.png
│       ├── icon-192.png     ← Android home screen icon
│       ├── icon-384.png
│       └── icon-512.png     ← Play Store / splash screen
├── src/
│   ├── main.jsx             ← Entry point + install banner
│   ├── App.jsx              ← Full app (5 tabs + onboarding)
│   └── InstallPrompt.jsx    ← Android install banner + iOS instructions
├── api/
│   └── chat.js              ← Vercel serverless proxy (API key stays server-side)
├── index.html               ← Full PWA meta tags, SW registration
├── vite.config.js
├── vercel.json
└── package.json
```

---

## Step 1 — Deploy to Vercel (5 minutes)

```bash
npm install
npm install -g vercel
vercel
```

Follow prompts. Your live URL appears at the end.
Example: https://helix-app.vercel.app

---

## Step 2 — Add Anthropic API Key

Vercel Dashboard → Your Project → Settings → Environment Variables

| Name                | Value           | Environments              |
|---------------------|-----------------|---------------------------|
| ANTHROPIC_API_KEY   | sk-ant-...      | Production + Preview + Dev |

Save → Deployments → Redeploy latest.

---

## Step 3 — Install as PWA (works immediately after deploy)

### Android (Chrome)
Chrome shows a native "Add to Home Screen" banner automatically.
The app also shows its own install banner above the nav bar.
Tap Install → it appears on the home screen like a native app.

### iOS (Safari)
1. Open your Vercel URL in Safari
2. Tap the Share button ⬆
3. Tap "Add to Home Screen"
4. Tap "Add"
The app shows iOS-specific instructions automatically.

---

## Step 4 — Google Play Store (~1 week, $25 one-time)

Google accepts PWAs natively via TWA (Trusted Web Activity).

1. Go to https://www.pwabuilder.com
2. Enter your Vercel URL
3. Click "Build My PWA" → Android package
4. Download the .aab file
5. Go to https://play.google.com/console
6. Create app → Upload .aab → Submit for review
7. Review takes 3–7 days

Cost: $25 one-time Google Play developer fee.

---

## Step 5 — Apple App Store (~2 weeks, $99/year)

Requires a Mac with Xcode installed.

```bash
# Install Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/ios
npx cap init HELIX com.yourname.helix --web-dir=dist

# Build the web app
npm run build

# Add iOS platform
npx cap add ios
npx cap sync

# Open in Xcode
npx cap open ios
```

In Xcode:
1. Set your Bundle ID and signing team
2. Replace the default icon set with your icons from /public/icons/
3. Product → Archive
4. Upload to App Store Connect
5. Submit for review (1–3 days)

Cost: $99/year Apple Developer Program.

---

## PWA Features Included

| Feature              | Status  | Notes                                    |
|----------------------|---------|------------------------------------------|
| Installable          | ✅      | Android native prompt + iOS instructions |
| Offline capable      | ✅      | Service worker caches app shell          |
| App shortcuts        | ✅      | Long-press icon: Log, Progress, AI       |
| Push notifications   | 🔜      | SW ready, needs backend trigger          |
| Background sync      | 🔜      | SW ready, needs server endpoint          |
| Splash screen        | ✅      | theme_color + icons in manifest          |
| Standalone display   | ✅      | No browser chrome when installed         |

---

## The Data Moat

Every logged metric is a data point. Every improvement is attributed
to an active peptide. At scale this becomes:

- "Users running BPC-157 report 67% faster recovery scores"
- Community benchmarks by goal, age, gender
- Protocol efficacy data no one else has

That's the defensible position. Protocols are a commodity.
Longitudinal biological outcome data tied to specific peptide
regimens is not.
