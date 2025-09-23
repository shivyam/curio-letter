# CurioLetter 📧

A modern newsletter application built with Next.js that sends users daily interesting facts and knowledge based on their specified interests.

## Features ✨

- **Interest Selection**: Interactive UI for users to choose their learning topics
- **Email Integration**: Welcome emails and newsletter functionality using Resend
- **Subscription Management**: Dashboard for users to manage their subscriptions

## Tech Stack 🛠️

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS v4
- **UI Components**: Heroicons
- **Form Handling**: React Hook Form with Zod validation
- **Email Service**: Resend
- **Language**: TypeScript

## Getting Started 🚀

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Resend account for email functionality

### Installation

1. Clone the repository:

```bash
git clone <your-repo-url>
cd curio-letter
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env.local
```

4. Edit `.env.local` with your configuration:

```env
RESEND_API_KEY=your_resend_api_key_here
FROM_EMAIL=noreply@yourdomain.com
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Run the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Email Setup 📬

### Resend Configuration

1. Sign up for a [Resend account](https://resend.com)
2. Verify your domain or use their testing domain
3. Get your API key from the dashboard
4. Add the API key to your `.env.local` file

### Email Features

- **Welcome Email**: Sent automatically when users subscribe
- **Newsletter**: Daily facts based on user interests
- **Unsubscribe Confirmation**: Sent when users unsubscribe

## Project Structure 📁

```
src/
├── app/
│   ├── api/
│   │   ├── subscribe/       # Subscription API endpoints
│   │   └── unsubscribe/     # Unsubscribe API endpoints
│   ├── dashboard/           # User dashboard page
│   └── page.tsx            # Main landing page
├── components/
│   ├── hero.tsx            # Hero section component
│   ├── features.tsx        # Features showcase
│   └── newsletter-signup.tsx # Subscription form
└── lib/
    ├── email-service.ts    # Email service integration
    └── utils.ts           # Utility functions
```

## Available Interest Categories 🎯

- Science & Technology 🔬
- History & Culture 📚
- Space & Exploration 🚀
- World Knowledge 🌍
- Innovation & Ideas 💡
- Learning & Education 🎓
- Arts & Creativity 🎨
- Nature & Environment 🌱

## API Endpoints 🔌

### POST /api/subscribe

Subscribe a new user to the newsletter.

**Request Body:**

```json
{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "interests": ["science", "space", "technology"]
}
```

### GET /api/subscribe?email=user@example.com

Get subscription details for a specific email.

### POST /api/unsubscribe

Unsubscribe a user from the newsletter.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

Built with ❤️ using Next.js, Tailwind CSS, and Heroicons.
