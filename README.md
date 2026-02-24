# People Intelligence Center (PIC)

A comprehensive HR analytics and people management platform built to solve the most critical challenges in Human Resources, People Operations, and Organizational Development.

## Core Challenges Addressed

- **High Turnover** - Risk prediction and exit analysis
- **Low Engagement** - Surveys (eNPS, Pulse, Custom) with anonymous responses
- **Lack of Career Structure** - Career ladders, skill assessments, and career paths
- **Subjective Evaluations** - 360-degree reviews with competency scoring
- **Difficulty Measuring Real Performance** - OKRs, objectives, and performance metrics
- **Ineffective Training** - Program tracking with completion and enrollment analytics
- **Lack of Strategic Data** - Dashboards and analytics for data-driven decisions
- **Poor Leadership-Team Communication** - One-on-ones and peer feedback tools
- **No Succession Planning** - Talent assessments and succession candidate management
- **Silent Burnout** - Wellbeing monitoring with burnout risk alerts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (Turbopack) + TypeScript |
| Database | Prisma 7 + SQLite (better-sqlite3) |
| Auth | NextAuth v5 (credentials + JWT sessions) |
| UI | shadcn/ui + Tailwind CSS 4 + Radix UI |
| Forms | React Hook Form + Zod v4 |
| Charts | Recharts |
| i18n | next-intl (English & Portuguese) |
| Notifications | Nodemailer (Email) + Slack + Teams |

## Modules

| # | Module | Description |
|---|--------|-------------|
| 1 | **Dashboard** | KPI overview: flight risks, pending reviews, wellbeing alerts |
| 2 | **Analytics** | People metrics: headcount, turnover rate, engagement scores |
| 3 | **Turnover** | Risk analysis, exit events, retention insights |
| 4 | **Engagement** | Survey management with anonymous responses |
| 5 | **Performance** | Reviews (annual, semi-annual, quarterly, 360) |
| 6 | **Career** | Career ladders, skill assessments, development paths |
| 7 | **Training** | Programs (online, in-person, workshops, certifications) |
| 8 | **Communication** | One-on-ones and peer feedback |
| 9 | **Succession** | Talent assessment and succession planning |
| 10 | **Wellbeing** | Burnout risk tracking and wellness check-ins |
| 11 | **Reviews** | 360-degree review cycles with competency ratings |
| 12 | **Settings** | Users, Integrations, Notifications, Webhooks, Data |

## Architecture

```
src/
├── app/[locale]/           # Locale-aware routing (EN/PT)
│   ├── (auth)/login/       # Authentication
│   ├── (dashboard)/        # 12 module pages
│   └── api/                # API routes & cron jobs
├── actions/                # Server actions (Zod + Prisma + revalidate)
├── components/
│   ├── ui/                 # shadcn components
│   ├── modules/            # Module-specific clients
│   ├── forms/              # Form dialogs/sheets
│   ├── layout/             # Header, sidebar, theme toggle
│   └── shared/             # Reusable widgets
├── lib/
│   ├── auth-utils.ts       # RBAC (requireModuleAccess)
│   ├── data-scope.ts       # Role-based data filtering
│   ├── permissions.ts      # Permission definitions
│   ├── notifications/      # Email/Slack/Teams channels
│   └── schemas/            # Zod validation schemas
├── i18n/                   # next-intl configuration
└── types/                  # TypeScript type definitions

prisma/
└── schema.prisma           # 30+ database models
```

## Key Features

- **Multi-role RBAC** - Admin, HR Manager, Team Leader, Employee
- **Real-time Dashboards** - KPI cards with live data
- **Survey Engine** - Engagement, eNPS, Pulse, Custom surveys
- **360 Reviews** - Multi-rater performance reviews with competency scoring
- **Career Development** - Skill assessments and career path tracking
- **Turnover Prediction** - Risk scoring and exit analysis
- **Wellbeing Monitoring** - Burnout detection with automated alerts
- **Succession Planning** - Talent pipeline for key positions
- **Webhook Integrations** - HMAC-SHA256 signed outbound webhooks with retry
- **Cron Jobs** - Survey reminders, review deadlines, burnout alerts
- **CSV Import/Export** - Bulk employee data management
- **Bilingual UI** - English and Portuguese
- **Dark Mode** - Full theme support
- **Responsive Design** - Mobile-friendly with shadcn/ui

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/CyberSecurityUP/People-Intelligence-Center.git
cd People-Intelligence-Center

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your settings

# Set up the database
npx prisma db push
npx prisma generate

# Seed the database (optional)
npm run prisma:seed

# Start development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Environment Variables

Create a `.env` file with:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-secret-key"
AUTH_URL="http://localhost:3000"
CRON_SECRET="your-cron-secret"
```

### Build for Production

```bash
npm run build
npm start
```

## Default Roles

| Role | Access |
|------|--------|
| **Admin** | Full access to all modules and settings |
| **HR Manager** | All modules, limited settings |
| **Team Leader** | Team-scoped data, reviews, one-on-ones |
| **Employee** | Self-service: own profile, surveys, feedback |

## License

MIT

---

> **README em Portugues:** [README.pt.md](./README.pt.md)
