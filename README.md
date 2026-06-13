# CorthubCRM

> Full-featured multi-tenant SaaS CRM built with Laravel 12, Inertia.js, React 19, TypeScript, Tailwind CSS v4, PostgreSQL, Redis, and Docker.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 12 (PHP 8.3) |
| Frontend | React 19 + TypeScript |
| Bridge | Inertia.js 2 |
| Styling | Tailwind CSS v4 + Shadcn/UI |
| Database | PostgreSQL 16 |
| Cache/Queue | Redis 7 + Laravel Horizon |
| Search | Typesense + Laravel Scout |
| WebSockets | Laravel Reverb |
| File Storage | MinIO (dev) / S3 (prod) |
| PDF | Laravel Browsershot |
| Auth | Laravel Sanctum + Spatie Permission |
| Testing | Pest (PHP) + Vitest (React) |
| Containers | Docker Compose |

## Quick Start

### Prerequisites

- Docker Desktop installed and running
- Git

### Setup

```bash
# Clone the repository
git clone <repo-url> corthub-crm
cd corthub-crm

# Run the bootstrap script
bash init.sh
```

### Add hosts file entries

Add these to your hosts file (`C:\Windows\System32\drivers\etc\hosts` on Windows, `/etc/hosts` on Mac/Linux):

```
127.0.0.1  corthub.localhost
127.0.0.1  app.corthub.localhost
```

### Start development

```bash
# Start all Docker services
docker compose up -d

# Start Vite dev server (in a separate terminal)
npm run dev
```

### Access

| Service | URL |
|---|---|
| App | http://app.corthub.localhost |
| Mailpit | http://localhost:8025 |
| MinIO Console | http://localhost:9001 |
| Typesense | http://localhost:8108 |
| Horizon | http://app.corthub.localhost/horizon |
| WebSocket | ws://localhost:8080 |

## Project Structure

```
corthub-crm/
├── app/
│   ├── Models/           # Eloquent models
│   ├── Modules/          # Domain modules (8 modules)
│   │   ├── Auth/
│   │   ├── Contacts/
│   │   ├── Pipeline/
│   │   ├── Communications/
│   │   ├── Tasks/
│   │   ├── Reports/
│   │   ├── Automation/
│   │   ├── Integrations/
│   │   └── Settings/
│   ├── Traits/           # Shared traits (BelongsToTenant, etc.)
│   ├── Scopes/           # Query scopes (TenantScope)
│   └── Http/Middleware/  # Tenant resolution, permissions
├── resources/js/
│   ├── Components/       # React components
│   │   ├── ui/           # Shadcn/UI components
│   │   ├── layouts/      # App & Auth layouts
│   │   └── shared/       # Reusable components
│   ├── Pages/            # Inertia pages
│   ├── types/            # TypeScript types
│   ├── hooks/            # Custom hooks
│   └── lib/              # Utilities
├── database/migrations/  # Database schemas
├── docker/               # Docker configs
└── tests/                # Pest + Vitest tests
```

## Multi-Tenancy

- **Strategy**: Single database with `tenant_id` column on all tenant-scoped tables
- **Identification**: Subdomain-based (`{tenant}.corthub.localhost`)
- **Isolation**: Laravel global scopes + middleware
- **Roles**: Tenant-scoped via Spatie Permission teams mode

## License

Proprietary. All rights reserved.
