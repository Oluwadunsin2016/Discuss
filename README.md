# Let’s Discuss Chat

A real-time chat client built with React, Vite, Socket.IO, React Query, Zustand, Tailwind CSS, and HeroUI.

## Features

- Account registration and login
- Protected app routes
- Direct messages and group conversations
- Online presence and typing indicators
- Read, delivered, and sent message states
- Group creation, group details, member management, and admin actions
- Profile editing and profile image support
- Responsive desktop and mobile chat layouts
- Offline route handling

## Setup

```bash
npm install
npm run dev
```

Create a local `.env` file if you want to override the hosted backend:

```bash
VITE_API_BASE_URL=https://let-us-discuss-server.onrender.com/api
VITE_SOCKET_URL=https://let-us-discuss-server.onrender.com
```

See `.env.example` for the default values.

## Scripts

```bash
npm run dev      # Start the local dev server
npm run build    # Create a production build
npm run lint     # Run ESLint
npm run preview  # Preview the production build
```

## Project Shape

- `src/app` contains the application shell and route wiring.
- `src/features` contains domain-owned pages and components for auth, chat, groups, and profile.
- `src/components` contains shared layout, feedback, toast, visual, and common UI components.
- `src/context` contains cross-app React context providers.
- `src/routes` contains route guards and routing utilities.
- `src/api` contains React Query hooks for auth, messages, and groups.
- `src/hooks/useSocketEvent.js` wires real-time Socket.IO events into app state.
- `src/store/useChatStore.js` stores live chat, group, presence, and typing state.
- `src/config/env.js` centralizes backend configuration.
