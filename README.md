![](.gitlab/bookherandbed.svg)

<center>

# BookHer&Bed Server

The backend service for the BookHer&Bed application.

</center>

## Overview

This repository contains the NestJS-based backend for the **BookHer&Bed** project. It provides the core API functionality, integrating various services to support the application's features.

## Technologies

- **Framework:** [NestJS](https://nestjs.com/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Runtime:** [Node.js](https://nodejs.org/)
- **API Documentation:** [Swagger/OpenAPI](https://swagger.io/)
- **Observability:** [OpenTelemetry](https://opentelemetry.io/)
- **Logging:** [Pino](https://getpino.io/)
- **Security:** [Helmet](https://helmetjs.github.io/)
- **Testing:** [Jest](https://jestjs.io/) & [Supertest](https://github.com/ladjs/supertest)
- **CI/CD:** [GitLab CI/CD](https://docs.gitlab.com/ee/ci/)

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v22.x recommended)
- [npm](https://www.npmjs.com/)

## Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run start:dev
   ```
   The server will be running at `http://localhost:3000` (default NestJS port).

## Running Tests

The project includes both unit and end-to-end (e2e) tests.

**Unit Tests:**
```bash
npm run test
```

**E2E Tests:**
```bash
npm run test:e2e
```

**Test Coverage:**
```bash
npm run test:cov
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run start` | Starts the application in production mode. |
| `npm run start:dev` | Starts the application in development mode with watch mode. |
| `npm run build` | Compiles the TypeScript code into JavaScript. |
| `npm run lint` | Runs ESLint to check for code quality issues. |
| `npm run format` | Formats the code using Prettier. |
| `npm run test` | Runs the unit test suite. |
| `npm run test:e2e` | Runs the end-to-end test suite. |

## CI/CD

This project uses GitLab CI/CD to automate testing and building. Every push to the repository triggers a pipeline that performs:
1. **Linting:** Ensures code style consistency.
2. **Testing:** Runs unit and e2e tests to prevent regressions.
3. **Build:** Verifies that the application compiles successfully.

## Documentation

API documentation can be accessed via Swagger at `/api` (once the server is running).
