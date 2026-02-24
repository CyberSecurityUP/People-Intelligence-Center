# People Intelligence Center (PIC)

Uma plataforma completa de analytics e gestao de pessoas, construida para resolver os desafios mais criticos de RH, DHO e People Operations.

## Dores Resolvidas

- **Alto Turnover** - Previsao de risco e analise de desligamentos
- **Baixo Engajamento** - Pesquisas (eNPS, Pulse, Custom) com respostas anonimas
- **Falta de Plano de Carreira** - Trilhas de carreira, avaliacao de skills e planos de desenvolvimento
- **Avaliacoes Subjetivas** - Reviews 360 com scoring por competencias
- **Dificuldade de Medir Performance** - OKRs, objetivos e metricas de desempenho
- **Treinamentos sem Resultado** - Acompanhamento de programas com analytics de conclusao
- **Falta de Dados Estrategicos** - Dashboards e analytics para decisoes baseadas em dados
- **Comunicacao Falha** - One-on-ones e feedback entre pares
- **Falta de Sucessao** - Avaliacao de talentos e gestao de pipeline de sucessao
- **Burnout Silencioso** - Monitoramento de bem-estar com alertas de burnout

## Stack Tecnologica

| Camada | Tecnologia |
|--------|-----------|
| Framework | Next.js 16 (Turbopack) + TypeScript |
| Banco de Dados | Prisma 7 + SQLite (better-sqlite3) |
| Auth | NextAuth v5 (credenciais + sessoes JWT) |
| UI | shadcn/ui + Tailwind CSS 4 + Radix UI |
| Formularios | React Hook Form + Zod v4 |
| Graficos | Recharts |
| i18n | next-intl (Ingles e Portugues) |
| Notificacoes | Nodemailer (Email) + Slack + Teams |

## Modulos

| # | Modulo | Descricao |
|---|--------|-----------|
| 1 | **Dashboard** | Visao geral de KPIs: riscos de saida, reviews pendentes, alertas de bem-estar |
| 2 | **Analytics** | Metricas de pessoas: headcount, taxa de turnover, scores de engajamento |
| 3 | **Turnover** | Analise de risco, eventos de saida, insights de retencao |
| 4 | **Engajamento** | Gestao de pesquisas com respostas anonimas |
| 5 | **Performance** | Reviews (anual, semestral, trimestral, 360) |
| 6 | **Carreira** | Trilhas de carreira, avaliacao de skills, planos de desenvolvimento |
| 7 | **Treinamento** | Programas (online, presencial, workshops, certificacoes) |
| 8 | **Comunicacao** | One-on-ones e feedback entre pares |
| 9 | **Sucessao** | Avaliacao de talentos e planejamento de sucessao |
| 10 | **Bem-estar** | Monitoramento de burnout e check-ins de wellness |
| 11 | **Reviews** | Ciclos de review 360 com ratings por competencia |
| 12 | **Configuracoes** | Usuarios, Integracoes, Notificacoes, Webhooks, Dados |

## Arquitetura

```
src/
├── app/[locale]/           # Roteamento com locale (EN/PT)
│   ├── (auth)/login/       # Autenticacao
│   ├── (dashboard)/        # 12 paginas de modulos
│   └── api/                # Rotas de API e cron jobs
├── actions/                # Server actions (Zod + Prisma + revalidate)
├── components/
│   ├── ui/                 # Componentes shadcn
│   ├── modules/            # Clientes por modulo
│   ├── forms/              # Dialogs/Sheets de formularios
│   ├── layout/             # Header, sidebar, theme toggle
│   └── shared/             # Widgets reutilizaveis
├── lib/
│   ├── auth-utils.ts       # RBAC (requireModuleAccess)
│   ├── data-scope.ts       # Filtragem de dados por role
│   ├── permissions.ts      # Definicoes de permissoes
│   ├── notifications/      # Canais Email/Slack/Teams
│   └── schemas/            # Schemas de validacao Zod
├── i18n/                   # Configuracao next-intl
└── types/                  # Definicoes de tipos TypeScript

prisma/
└── schema.prisma           # 30+ modelos de banco de dados
```

## Funcionalidades Principais

- **RBAC Multi-role** - Admin, Gestor RH, Lider de Time, Colaborador
- **Dashboards em Tempo Real** - Cards de KPI com dados ao vivo
- **Motor de Pesquisas** - Engajamento, eNPS, Pulse, Custom
- **Reviews 360** - Avaliacoes multi-avaliador com scoring por competencias
- **Desenvolvimento de Carreira** - Avaliacao de skills e trilhas de carreira
- **Previsao de Turnover** - Scoring de risco e analise de saidas
- **Monitoramento de Bem-estar** - Deteccao de burnout com alertas automaticos
- **Planejamento de Sucessao** - Pipeline de talentos para posicoes-chave
- **Integracoes via Webhook** - Webhooks assinados com HMAC-SHA256 e retry
- **Cron Jobs** - Lembretes de pesquisa, prazos de review, alertas de burnout
- **Importacao/Exportacao CSV** - Gestao em massa de dados de colaboradores
- **UI Bilingue** - Ingles e Portugues
- **Modo Escuro** - Suporte completo a temas
- **Design Responsivo** - Mobile-friendly com shadcn/ui

## Como Comecar

### Pre-requisitos

- Node.js 18+
- npm

### Instalacao

```bash
# Clonar o repositorio
git clone https://github.com/CyberSecurityUP/People-Intelligence-Center.git
cd People-Intelligence-Center

# Instalar dependencias
npm install

# Configurar variaveis de ambiente
cp .env.example .env
# Edite o .env com suas configuracoes

# Configurar o banco de dados
npx prisma db push
npx prisma generate

# Popular o banco (opcional)
npm run prisma:seed

# Iniciar servidor de desenvolvimento
npm run dev
```

A aplicacao estara disponivel em **http://localhost:3000**

### Variaveis de Ambiente

Crie um arquivo `.env` com:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="sua-chave-secreta"
AUTH_URL="http://localhost:3000"
CRON_SECRET="seu-segredo-cron"
```

### Build para Producao

```bash
npm run build
npm start
```

## Roles Padrao

| Role | Acesso |
|------|--------|
| **Admin** | Acesso total a todos os modulos e configuracoes |
| **Gestor RH** | Todos os modulos, configuracoes limitadas |
| **Lider de Time** | Dados do time, reviews, one-on-ones |
| **Colaborador** | Self-service: perfil, pesquisas, feedback |

## Licenca

MIT

---

> **English README:** [README.md](./README.md)
