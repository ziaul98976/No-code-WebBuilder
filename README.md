# No-Code WebBuilder

A comprehensive no-code web builder platform with a full-stack architecture. This repository contains both the backend API and frontend application for building and managing websites without writing code.

## Project Structure

```
.
├── nocode-backend-main/       # Backend API (Node.js/Express/TypeScript)
│   ├── src/
│   │   ├── config/            # Database and application configuration
│   │   ├── controllers/       # API route controllers
│   │   ├── entities/          # Database entities/models
│   │   ├── middlewares/       # Express middleware
│   │   ├── migrations/        # Database migrations
│   │   ├── repositories/      # Data access layer
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic services
│   │   ├── types/             # TypeScript type definitions
│   │   ├── utils/             # Utility functions
│   │   └── webEngine/         # Web compiler and engine
│   ├── scripts/               # Database setup and migration scripts
│   └── package.json
│
└── nocode-frontend/           # Frontend Application (React/TypeScript)
    ├── src/
    │   ├── components/        # React components
    │   ├── builder/           # Builder-specific components
    │   ├── DragNDropEngine/   # Drag and drop functionality
    │   ├── hooks/             # React custom hooks
    │   ├── layouts/           # Layout components
    │   ├── routes/            # Route definitions
    │   ├── services/          # API and utility services
    │   ├── stores/            # State management
    │   └── types/             # TypeScript types
    ├── public/                # Static assets
    └── package.json
```

## Features

- **No-Code Website Builder**: Drag and drop interface to create websites
- **Multi-tenant Support**: Full tenant isolation and database per tenant
- **Component Registry**: Reusable component library
- **Template System**: Pre-built templates for quick site creation
- **AI Editor Integration**: AI-powered code editing capabilities
- **Image Upload**: Built-in image management
- **Page Versioning**: Track and manage page versions
- **Domain Management**: Custom domain support
- **Authentication**: User account and session management

## Tech Stack

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **MikroORM** for database management
- **PostgreSQL** database (configured)
- **Multer** for file uploads
- **Nodemailer** for email services

### Frontend
- **React** with TypeScript
- **Vite** build tool
- **TanStack Router** for routing
- **Drag and Drop Engine** for builder functionality
- **ESLint** for code quality

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- PostgreSQL database
- MongoDB (for tenant databases)

### Backend Setup

```bash
cd nocode-backend-main
npm install
npm run db:prepare      # Prepare database
npm run migrations:run  # Run migrations
npm run dev            # Start development server
```

### Frontend Setup

```bash
cd nocode-frontend
npm install
npm run dev            # Start development server
```

## Development

### Backend API Documentation
See [API README](nocode-backend-main/api.readme.md) for detailed API documentation.

### Building for Production

**Backend:**
```bash
cd nocode-backend-main
npm run build
npm start
```

**Frontend:**
```bash
cd nocode-frontend
npm run build
```

## Project Status

This is an active development project with regular updates and improvements.

## License

Please see LICENSE file for licensing information.

## Support

For issues, questions, or contributions, please open an issue or pull request on GitHub.
