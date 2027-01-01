# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react)
  uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc)
  uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it,
see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing
`oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
    "$schema": "./node_modules/oxlint/configuration_schema.json",
    "plugins": ["react", "typescript", "oxc"],
    "options": {
        "typeAware": true
    },
    "rules": {
        "react/rules-of-hooks": "error",
        "react/only-export-components": ["warn", { "allowConstantExport": true }]
    }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and
categories.

## Testing

The frontend uses Vitest and React Testing Library for unit and component testing.

### Testing Stack

- Vitest
- React Testing Library
- jsdom
- jest-dom
- user-event

### Run Tests

`npm test`

### Run Tests in Watch Mode

`npm run test:watch`

### Test Organization

Tests are located in the `tests/` directory and follow the feature-based structure of the application.

API requests are mocked using Vitest's built-in mocking utilities.

## API Client

The frontend uses a centralized API client located in `src/shared/api/`.

### Configuration

Create a `.env.local` file in the frontend directory based on `.env.example`.

```dotenv
VITE_API_BASE_URL=http://localhost:8080
```

### Features

- GET, POST and PATCH requests using the native Fetch API
- JSON request and response processing
- Optional JWT Bearer authentication
- Centralized HTTP and network error handling using `ApiError`
- Support for empty responses and HTTP 204 No Content

### Usage

```typescript
import { apiClient } from './shared/api/apiClient'

// GET
await apiClient.get('/api/admin/users', token)

// POST
await apiClient.post('/api/auth/login', credentials)

// PATCH
await apiClient.patch('/api/users/me', profileData, token)
```

All methods support generic response types and return `Promise<T | null | undefined>`.

### Error Handling

HTTP and network failures are represented by `ApiError`.

HTTP errors preserve the response status code and the backend error message, if available. Network errors have no HTTP
status code.

### Local Development

- Backend: `http://localhost:8080`
- Frontend: `http://localhost:5173`

The backend must be running with the appropriate environment configuration. Activate the Spring Boot `dev` profile to
initialize development data, including the development admin account.

### Testing

The API client is tested using Vitest and mocked HTTP requests.

Manual integration testing has successfully verified GET, POST and PATCH requests, JWT authentication, HTTP error
handling and CORS compatibility with the local Spring Boot backend.
