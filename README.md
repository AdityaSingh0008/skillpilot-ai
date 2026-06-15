# 🚀 SkillPilot AI – Career & Learning Assistant

> An AI-powered career assistant for B.Tech CSE (UX/UI) students — built for placements.

![SkillPilot AI](https://img.shields.io/badge/SkillPilot-AI-6366f1?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![Claude AI](https://img.shields.io/badge/Powered%20by-Claude%20AI-orange?style=for-the-badge)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🤖 AI Chat | Ask career, skill, interview, project questions |
| 🗺️ Career Roadmap | AI-generated personalized learning roadmap |
| 📄 Resume Analyzer | ATS score + improvement suggestions |
| ⭐ Skill Tracker | Visual progress tracker for UX/Dev/Soft skills |

---

## 🛠️ Tech Stack

- **Frontend**: HTML, CSS (animations, glassmorphism), Vanilla JS
- **Backend**: Node.js + Express.js
- **AI**: Anthropic Claude API (claude-sonnet-4-6)
- **Database**: None (expandable with MongoDB/MySQL)
- **Deployment**: Vercel / Railway / Render

---

## 🔧 Local Setup — Step by Step

### Step 1: Install Prerequisites

Install these if you don't have them:
- [Node.js](https://nodejs.org/) (v18 or above)
- [VS Code](https://code.visualstudio.com/)
- [Git](https://git-scm.com/)

### Step 2: Open in VS Code

```bash
# Open VS Code, then open the terminal (Ctrl + `)
# Navigate to where you saved the project
cd path/to/skillpilot
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Set Up API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account and generate an API key
3. Open the `.env` file in VS Code
4. Replace `your_api_key_here` with your actual key:

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
PORT=3000
```

### Step 5: Run the Project

```bash
npm start
```

Open your browser and go to: **http://localhost:3000**

For development (auto-restart on changes):
```bash
npm run dev
```

---

## 📤 Push to GitHub — Step by Step

### Step 1: Create a GitHub Account
Go to [github.com](https://github.com) and sign up (free)

### Step 2: Create a New Repository
1. Click the **+** button → **New repository**
2. Name it: `skillpilot-ai`
3. Keep it **Public** (recruiters can see it!)
4. Do NOT check "Add README" (we already have one)
5. Click **Create repository**

### Step 3: Initialize Git Locally

Open VS Code terminal and run these commands one by one:

```bash
# Initialize git in your project folder
git init

# Add all files
git add .

# Make your first commit
git commit -m "🚀 Initial commit: SkillPilot AI - Career Assistant"

# Connect to your GitHub repo (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/skillpilot-ai.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 4: Every Time You Make Changes

```bash
git add .
git commit -m "✨ Add: describe what you changed"
git push
```

---

## 🌐 Deploy Online (Free)

### Option 1: Railway (Recommended — Easiest)
1. Go to [railway.app](https://railway.app)
2. Sign in with GitHub
3. Click **New Project** → **Deploy from GitHub repo**
4. Select `skillpilot-ai`
5. Add environment variable: `ANTHROPIC_API_KEY = your_key`
6. Done! You get a live URL 🎉

### Option 2: Render
1. Go to [render.com](https://render.com)
2. New → Web Service → Connect GitHub repo
3. Build Command: `npm install`
4. Start Command: `node server/index.js`
5. Add `ANTHROPIC_API_KEY` in Environment section

---

## 📁 Project Structure

```
skillpilot/
├── public/              # Frontend (what users see)
│   ├── index.html       # Main HTML page
│   ├── css/
│   │   └── style.css    # All styles + animations
│   └── js/
│       └── app.js       # Frontend JavaScript
├── server/
│   └── index.js         # Express server entry point
├── routes/
│   ├── chat.js          # AI chat API route
│   ├── roadmap.js       # Roadmap generator route
│   └── resume.js        # Resume analyzer route
├── .env                 # API keys (NEVER push this!)
├── .gitignore           # Files to ignore in git
├── package.json         # Project dependencies
└── README.md            # This file
```

---

## 💡 Resume Points to Add

```
• Built SkillPilot AI — an AI-powered career assistant using Node.js, Express,
  and Anthropic Claude API with features: AI chat, resume analyzer, roadmap generator
• Implemented RESTful API with rate limiting, CORS, and environment-based config
• Designed responsive UI with CSS animations, glassmorphism effects (Space Grotesk font)
• Integrated Claude AI (claude-sonnet-4-6) for personalized career guidance
```

---

## 🤝 Contributing

This is a personal learning project. Feel free to fork and extend!

---

**Made with ❤️ for B.Tech UX/UI students preparing for placements**
