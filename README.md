# 🚀 AvatarForge — Next-Gen AI SaaS Platform

<div align="center">

  ![AvatarForge Banner](https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&h=400&fit=crop)

  ### **Transform Text into Lifelike Talking AI Avatars, Cloned Voices, and Video Content in Seconds.**

  [![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
  [![Trigger.dev](https://img.shields.io/badge/Trigger.dev-v3-orange?style=for-the-badge&logo=trigger.dev)](https://trigger.dev/)
  [![InsForge Backend](https://img.shields.io/badge/InsForge-Postgres-blue?style=for-the-badge)](https://insforge.dev)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)

</div>

---

## 🌟 Overview

**AvatarForge** is a state-of-the-art 2026 AI SaaS platform designed for digital creators, marketers, educators, and businesses. Built on top of **Next.js 15 App Router**, **Trigger.dev v3**, and **InsForge Backend-as-a-Service**, AvatarForge delivers asynchronous AI video generation, voice cloning, and text-to-speech workflows with near-zero latency UX and zero timeout limits.

---

## ✨ Key Features

### 🎬 1. AI Video Avatar Generator
* **Talking Head Synthesis**: Create natural, lip-synced talking avatar videos using your own custom avatar image or built-in presenter presets.
* **Dual Aspect Ratios**: Choose between **16:9 Landscape** (YouTube, LinkedIn) and **9:16 Vertical** (TikTok, Instagram Reels, YouTube Shorts).
* **AI Scriptwriting Assistant**: Built-in script generator powered by **OpenRouter (GPT-4o)** with customizable tones (*Professional, Friendly, Energetic, Educational, Promotional*).
* **Live Dynamic Preview**: Instant real-time UI preview updating as you swap avatars, voices, ratios, and duration options (5s, 10s, 20s, 30s, 60s).
* **Real-time Job Progress**: Step-by-step progress tracking (*Voice synthesis → Audio upload → Video rendering → Storage sync → Ready*).

### 🎙️ 2. AI Voice Cloning & TTS
* **10-Second Voice Cloning**: Upload a brief 10-second sample of any speaker to create a custom AI voice clone powered by **Replicate XTTS-v2**.
* **Voice Cloning TTS Studio**: Generate expressive natural speech from any text using your custom cloned voices or default voice personas.
* **Intelligent Failover Pipeline**: Dual-engine architecture featuring **Deepgram Aura-2** as the primary voice engine with automatic failover to **Google Gemini 3.1 Flash Speech**.

### 🎨 3. Modern Bento UI & Library
* **Linear-Grade Dashboard**: Sleek dark/light theme supporting modern glassmorphism, glowing left-accent active states, and fluid micro-animations.
* **My Library & Asset Grid**: Manage, preview in modal dialogs, download, and delete all generated videos, audio clips, and custom avatars.

---

## 🏗️ Architecture & AI Pipeline

AvatarForge separates UI responsiveness from long-running AI compute using **Trigger.dev** background task orchestrations:

```
[ User Action / Form Submit ]
            │
            ▼
┌─────────────────────────┐
│ Next.js Server Action   │ ──► Insert DB Record ("pending")
└─────────────────────────┘
            │
            ▼
┌─────────────────────────┐
│ Trigger.dev Worker      │
└─────────────────────────┘
            │
  ┌─────────┴─────────────────────────────┐
  │                                       │
  ▼                                       ▼
Step 1: OpenRouter / Deepgram       Step 2: D-ID Talking Head /
        Gemini Voice Synthesis              Replicate XTTS-v2 Engine
  │                                       │
  └─────────┬─────────────────────────────┘
            │
            ▼
Step 3: InsForge Storage Upload (S3/OSS)
            │
            ▼
Step 4: InsForge Postgres DB Update ("completed")
```

---

## 🛠️ Tech Stack

| Domain | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router, Server Actions) |
| **Language** | TypeScript (Strict Mode) |
| **Backend & Database** | InsForge (Postgres DB + RLS Policies + Storage Buckets) |
| **Background Orchestration** | Trigger.dev v3 |
| **AI Gateway** | OpenRouter (GPT-4o Mini, Gemini 3.1 Flash Speech, Deepgram Aura-2) |
| **Avatar & Voice Models** | D-ID Talks API, Replicate XTTS-v2 |
| **Styling & UI** | Tailwind CSS v4, Lucide React, Radix UI Components |

---

## 🚦 Getting Started

### Prerequisites

* **Node.js**: `v20.17.0` or higher
* **npm**: `v10` or higher
* **Trigger.dev Account**: For background task execution
* **InsForge Account**: API Base URL & Public Anon Key
* **API Keys**: D-ID, Replicate, and OpenRouter

### 1. Repository Setup

```bash
git clone https://github.com/Vivek-736/AvatarForge.git
cd AvatarForge
npm install
```

### 2. Environment Variables Configuration

Create a `.env.local` file in the root directory:

```env
# InsForge Credentials
NEXT_PUBLIC_INSFORGE_URL=https://ns7dbx3c.ap-southeast.insforge.app
NEXT_PUBLIC_INSFORGE_ANON_KEY=your_insforge_anon_key

# Trigger.dev Credentials
TRIGGER_SECRET_KEY=tr_dev_your_secret_key

# AI Provider API Keys
DID_API_KEY=Basic your_did_base64_key
REPLICATE_API_TOKEN=r8_your_replicate_token
OPENROUTER_API_KEY=sk-or-v1-your_openrouter_key
```

Also maintain `.env` for Trigger.dev background worker access:

```env
REPLICATE_API_TOKEN=r8_your_replicate_token
OPENROUTER_API_KEY=sk-or-v1-your_openrouter_key
DID_API_KEY=Basic your_did_base64_key
```

### 3. Database Migration & Storage Setup

Run the InsForge CLI to ensure all required PostgreSQL tables and public storage buckets exist:

```bash
# Apply database schema & RLS policies
npx @insforge/cli db query "migrations/20260718211000_create-voice-tables.sql"

# Create public storage buckets
npx @insforge/cli storage create-bucket avatars --public --yes
npx @insforge/cli storage create-bucket voices --public --yes
npx @insforge/cli storage create-bucket videos --public --yes
```

### 4. Running Locally

Start both the Next.js development server and the Trigger.dev background task worker in separate terminal sessions:

**Terminal 1 (Next.js Application):**
```bash
npm run dev
```

**Terminal 2 (Trigger.dev Worker):**
```bash
npx trigger.dev@latest dev
```

Visit `http://localhost:3000` to access the app.

---

## 📂 Project Structure

```
├── app/
│   ├── actions/                  # Next.js Server Actions (Voice, Video, Auth, Avatar)
│   ├── dashboard/
│   │   ├── avatars/              # Avatar Creation & Library Management
│   │   ├── video-avatar/         # AI Video Avatar Listing & Create Studio
│   │   ├── voice-cloning/        # Dual-tab Voice Cloning & TTS Studio
│   │   └── layout.tsx            # Modern Linear-style Dashboard Sidebar & Header
│   └── page.tsx                  # 2026 Awwwards-inspired Landing Page
├── components/                   # Reusable UI Components & Dialogs
├── lib/                          # Utility functions & Shared Constants
├── trigger/                      # Trigger.dev Background Task Definitions
│   ├── generate-avatar-video.ts  # Video synthesis pipeline
│   ├── voice-cloning.ts          # XTTS-v2 voice training task
│   └── voice-tts.ts              # Async speech generation task
└── trigger.config.ts             # Trigger.dev configuration
```

---

## 🔒 Security & Performance

* **Row Level Security (RLS)**: Enforced across all InsForge PostgreSQL tables (`avatars`, `cloned_voices`, `generated_audios`, `video_generations`).
* **Server Action Isolation**: All API keys reside strictly on the server or inside Trigger.dev workers, never exposed to client bundles.
* **Asynchronous Offloading**: Background task execution prevents HTTP timeouts on 60-second video renders.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.
