# ✝ LoveWorld Projector AI

**Intelligent Church Display System — v2.0 Pro**

Automatically detects and projects scriptures and LoveWorld song lyrics in real-time using AI.

---

## 🚀 Quick Deploy to Vercel (Recommended)

### Step 1 — Create GitHub Repository
1. Go to [github.com](https://github.com) and sign up / log in
2. Click **"New"** → name it `loveworld-projector`
3. Keep it **Public**, click **Create repository**
4. Upload all files from this folder (drag & drop the zip, or use GitHub Desktop)

### Step 2 — Get Your Anthropic API Key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up for a free account
3. Click **"API Keys"** → **"Create Key"**
4. Copy the key (starts with `sk-ant-...`)
5. Add a minimum of **$5 credit** (goes a very long way at ~$0.003 per service)

### Step 3 — Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign up with your GitHub account
2. Click **"Add New Project"**
3. Select your `loveworld-projector` repository → click **Import**
4. Under **"Environment Variables"**, add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** paste your API key from Step 2
5. Click **"Deploy"**
6. ✅ Your app is live! Vercel gives you a URL like `loveworld-projector.vercel.app`

---

## 💻 Run Locally (Optional)

```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in Chrome.

> Note: For local dev, create a `.env` file with:
> ```
> ANTHROPIC_API_KEY=sk-ant-your-key-here
> ```

---

## 🖥️ Sunday Service Setup

1. Open your app URL in **Google Chrome** on the projection laptop
2. Connect laptop to projector — you should see **two screens**
3. Click **📺 Project** → drag the window to the projector screen → press **F11** for fullscreen
4. Optional: Click **👤 Stage** to open the pastor's confidence monitor on a third screen
5. Click **🎙 Start Listening** before service begins
6. Switch between **Preacher** / **Choir** / **Announce** modes as needed

---

## 📱 Features

| Feature | Description |
|---------|-------------|
| 🤖 AI Scripture Detection | Detects scriptures automatically — even paraphrased |
| 🎵 Song Recognition | Matches choir singing to your LoveWorld song library |
| 📖 11 Bible Versions | KJV, NKJV, NIV, ESV, NLT, AMPC, TPT, MSG, CJB, NASB, CSB |
| 📋 Service Planner | Build your full service order before Sunday |
| 📺 Projector Window | Clean full-screen display for the congregation |
| 👤 Stage Display | Confidence monitor for pastor / worship leader |
| 🎨 5 Themes | Obsidian, Royal Navy, Ivory, Crimson, Emerald |
| ⭐ Favorites | Star frequently used scriptures and songs |
| 📣 Announcements | Custom text slides for notices |
| ◼ Blackout | Instantly blank the screen |
| 📚 Song Library | Add unlimited LoveWorld songs with lyrics |

---

## 💰 Cost

- **Hosting (Vercel):** Free
- **AI Usage (Anthropic):** ~$0.50–$1.00/month for typical Sunday use
- **Total:** Under $1/month

---

## 🔧 Troubleshooting

**"AI not connected" error**
→ Check that `ANTHROPIC_API_KEY` is set in Vercel → Settings → Environment Variables. Redeploy after adding it.

**Microphone not working**
→ Use Google Chrome. Allow microphone access when prompted. HTTPS is required (Vercel provides this automatically).

**Projector window not updating**
→ Make sure both windows are on the same browser. Pop-up blockers may prevent the window from opening — allow pop-ups for your site.

---

*Built with ❤️ for the LoveWorld/Christ Embassy family*
