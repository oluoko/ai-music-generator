# AI Music Generator

A SaaS application that generates original music using AI. It creates songs from simple text descriptions, custom lyrics or style prompts. It has user authentication, a credit-based payment system using Polar.sh and background processing queues to handle user load. It is designed to run on the free tiers of its services, subject to their limits.

**Technologies:** pnpm, Next.js 15, React, TypeScript, Tailwind CSS, shadcn/ui, Better Auth, Prisma, Polar, Python, FastAPI, Modal, Inngest, Neon and Cloudflare R2.

## ACE-Step Model

This application uses the music generation model from the [ACE-Step repository](https://github.com/ace-step/ACE-Step). The Modal image installs it for you. To browse the source locally:

```bash
git clone https://github.com/ace-step/ACE-Step.git
cd ACE-Step
```

## Features

- 🎵 AI music generation with ACE-Step
- 🧠 LLM-powered lyric and prompt generation with Qwen2-7B
- 🖼️ AI thumbnail generation with stabilityai/sdxl-turbo
- 🎤 Generation from descriptions, custom lyrics or described lyrics
- 🎸 Instrumental option for music without vocals
- ⚡ Serverless GPU processing with Modal
- 📊 Background generation queue with Inngest
- 💳 Credit-based system
- 💰 Credit packs sold through Polar.sh
- 👤 User authentication with Better Auth
- 🎧 Community feed to discover, play and like songs
- 🎛️ Personal dashboard to manage, play and publish songs
- 🗄️ Audio and cover art stored in Cloudflare R2

## Setup

### Clone the repository

```bash
git clone --recurse-submodules https://github.com/oluoko/ai-music-generator.git
cd ai-music-generator
```

### Cloudflare R2

1. In the Cloudflare dashboard, open **R2** and create a bucket with the **Standard** storage class.
2. Create an R2 API token with **Object Read & Write** permission, limited to that bucket.
3. Save the Access Key ID, the Secret Access Key and your Cloudflare account ID.

The bucket can stay private. The app plays files through presigned URLs that expire after one hour.

### Backend

Install [Python 3.12](https://www.python.org/downloads/), then create and activate a virtual environment:

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

With Conda, use this instead of the two environment commands:

```bash
conda create -n ai-music python=3.12
conda activate ai-music
```

Set up Modal:

```bash
modal setup
```

In the Modal dashboard, create a secret named `ai-music-gen-secret`:

```dotenv
R2_ACCOUNT_ID=<your_cloudflare_account_id>
R2_ACCESS_KEY_ID=<your_r2_access_key_id>
R2_SECRET_ACCESS_KEY=<your_r2_secret_access_key>
R2_BUCKET_NAME=<your_r2_bucket_name>
```

Deploy the backend:

```bash
modal deploy main.py
```

Copy the URLs of the three `generate_*` endpoints for the frontend. The endpoints require Modal proxy auth, so also create a proxy auth token in your Modal settings.

### Frontend

```bash
cd frontend
pnpm i
cp .env.example .env
```

Fill in `.env`:

| Variables                                                                          | Purpose                            |
| ---------------------------------------------------------------------------------- | ---------------------------------- |
| `DATABASE_URL`                                                                     | Neon database connection           |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`                                            | Authentication                     |
| `MODAL_KEY`, `MODAL_SECRET`                                                        | Modal proxy auth token             |
| `GENERATE_FROM_DESCRIPTION`                                                        | URL of `generate_from_description` |
| `GENERATE_WITH_LYRICS`                                                             | URL of `generate_with_lyrics`      |
| `GENERATE_FROM_DESCRIBED_LYRICS`                                                   | URL of `generate_with_described`   |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`      | File storage                       |
| `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`                                       | Payments                           |
| `LARGE_PACK_ID`, `MEDIUM_PACK_ID`, `SMALL_PACK_ID` and their `NEXT_PUBLIC_` copies | Credit packs                       |

Create the database tables and start the app:

```bash
pnpm db:push
pnpm dev
```

### Queue

In a second terminal, run the Inngest development server:

```bash
cd frontend
pnpm dlx inngest-cli@latest dev
```
