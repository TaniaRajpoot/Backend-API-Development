# Project 2: Backend API Development

## Overview
This project transitions the GroundedLife application from a client-side localStorage state model to a decoupled, client-server web architecture. It implements a robust RESTful API backend using Node.js and Express to manage application logic, data flow, validation, and authorization.

## Architecture
The backend is structured around a decoupled Controller-Service-Repository pattern:
1. **Routing Layer (`/routes`)**: Defines clean, semantic, RESTful HTTP endpoints for habits, moods, and journal entries.
2. **Controller Layer (`/controllers`)**: Manages incoming requests, coordinates status codes, and returns responses.
3. **Service Layer (`/services`)**: Implements application logic, including the server-side streak calculations and input validators.
4. **Repository Layer (`/repositories`)**: Simulates stateless database storage through a lightweight JSON file store (`/data/store.json`).
5. **Security & Protection Layer (`/middleware`)**: Employs syntactic and semantic validation as well as token-based authentication.

## API Endpoints

### State & Settings
* **`GET /api/state`**: Retrieve the full state profile of the application.
* **`PUT /api/habits/theme`**: Save theme toggle preferences (`light`/`dark`).

### Daily Habits Checklist
* **`GET /api/habits`**: Retrieve current habit entries.
* **`POST /api/habits`**: Create a new habit entry. Requires unique name validation.
* **`PUT /api/habits/:id`**: Toggle habit completion status.
* **`DELETE /api/habits/:id`**: Remove a habit entry.

### Mood & Journal Reflections
* **`POST /api/mood`**: Log daily mood state.
* **`POST /api/journal`**: Save daily reflection notes.

## Security & Verification (The Gatekeeper Rule)
* **Authentication**: Enforced via static Bearer token validation for state-modifying requests (POST, PUT, DELETE).
* **Validation**:
  - Syntactic validation filters invalid properties, enforces character limits (40 for habits, 1000 for journal entries), and runs inputs through HTML escaping to neutralize XSS injection risks.
  - Semantic validation checks mood entries against predefined options.
* **Response Codes**: Communicates clearly with HTTP status codes:
  - `200 OK`: Successful retrieval/update operations.
  - `201 Created`: Successfully created a habit.
  - `400 Bad Request`: Input syntax errors or duplicate habit entries.
  - `401 Unauthorized`: Missing authentication token.
  - `403 Forbidden`: Invalid authentication token.
  - `404 Not Found`: Target resources that do not exist.
  - `500 Internal Error`: Backend exceptions.

## Running the Server
1. Ensure dependencies are installed inside the Project 2 folder:
   ```bash
   npm install
   ```
2. Start the Express development server:
   ```bash
   node server.js
   ```
3. Open `http://localhost:3000` in your web browser to access the dynamic dashboard.
