# AI SupportHub — MERN + AI-Assisted Support Desk

A production-style MERN project built for Full Stack Engineer roles that ask for Node.js, Express.js, MongoDB, React, Context API, Tailwind CSS, REST APIs, AI-assisted development, deployment workflows, and bonus AI/LLM integrations.

This project is intentionally resume-friendly: it has authentication, role-based access, REST API architecture, MongoDB schemas, real-time updates, an AI copilot workflow, and Docker-based local MongoDB setup.

## What it does

AI SupportHub is a SaaS-style support ticket platform where customers create tickets and agents/admins manage them. The AI Copilot can:

- Classify tickets by category, priority, sentiment, confidence, and tags.
- Summarize long ticket threads into concise engineering notes.
- Draft customer replies using matching knowledge base articles as context.
- Run with a mock AI provider by default, or connect to OpenAI-compatible / Claude-style APIs through environment variables.

## Tech Stack

### Frontend

- React.js
- React Router
- Context API
- Tailwind CSS
- Axios
- Socket.IO Client
- Vite

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Role-Based Access Control
- Zod Validation
- Socket.IO
- REST APIs
- AI Provider Abstraction

### DevOps / Workflow

- Git-ready structure
- Docker Compose for MongoDB
- Environment-based configuration
- Seed script for demo data

## Features

### Authentication & Authorization

- Register/login
- JWT-based auth
- Roles: admin, agent, customer
- Protected API routes
- Role-based AI actions

### Ticket Management

- Create tickets
- Search and filter tickets
- Update status, priority, and category
- Add comments
- Customer-specific access restrictions

### Real-Time System

- Socket.IO room subscription per ticket
- Real-time comments
- Real-time ticket update events

### Knowledge Base

- Create and search articles
- Use articles as AI context for reply generation

### AI Copilot

- `POST /api/ai/tickets/:id/classify`
- `POST /api/ai/tickets/:id/summarize`
- `POST /api/ai/tickets/:id/draft-reply`

The AI layer is implemented in `backend/src/services/aiService.js` and supports:

- `AI_PROVIDER=mock` for offline demos
- `AI_PROVIDER=openai` for OpenAI-compatible chat completion APIs
- `AI_PROVIDER=anthropic` for Claude-style APIs

## Quick Start

### 1. Start MongoDB

```bash
docker compose up -d
```

Or use your own local MongoDB instance.

### 2. Backend setup

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

Backend runs on:

```bash
http://localhost:5000
```

### 3. Frontend setup

Open a new terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on:

```bash
http://localhost:5173
```

## Demo Accounts

After running `npm run seed` in the backend:

```text
Admin: admin@example.com / password123
Agent: agent@example.com / password123
Customer: customer@example.com / password123
```

## AI Configuration

By default, the app uses a mock AI provider so the project works without an API key.

### Mock AI

```env
AI_PROVIDER=mock
```

### OpenAI-compatible provider

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4o-mini
OPENAI_BASE_URL=https://api.openai.com/v1
```

### Claude-style provider

```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_key_here
ANTHROPIC_MODEL=claude-3-5-sonnet-20240620
```

## Folder Structure

```text
ai-supporthub/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── index.js
│   │   └── seed.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Resume Bullets

Use these bullets only after you understand and can demo the project:

- Built an AI-powered MERN support desk with JWT authentication, role-based access control, ticket management, real-time comments, and AI-assisted support workflows.
- Developed scalable Node.js/Express REST APIs with layered routes, middleware, controllers-style separation, validation, centralized error handling, and MongoDB/Mongoose data models.
- Implemented AI Copilot features for ticket classification, conversation summarization, and customer reply drafting using knowledge base context and provider-based LLM integration.
- Built a responsive React.js dashboard with Context API, React Router, Axios, Tailwind CSS, protected routes, searchable tickets, and role-specific UI actions.
- Added Socket.IO-based real-time ticket updates and comments to support live collaboration between customers and support agents.
- Designed deployment-ready configuration using environment variables, Docker Compose for MongoDB, seed scripts, and Git-based project structure.

## Interview Talking Points

- Why a ticket system is a good SaaS architecture demo.
- How JWT authentication and RBAC are implemented.
- How ticket data, comments, users, and knowledge base articles are modeled in MongoDB.
- How the AI provider abstraction allows switching between mock, OpenAI-compatible, and Claude-style providers.
- How knowledge base articles are retrieved and injected as context for AI reply drafting.
- How Socket.IO rooms prevent broadcasting every update to every connected user.
- How to improve the project next: TypeScript, Dockerizing backend/frontend, Redis queues, file uploads, vector embeddings, semantic search, unit tests, CI/CD.
