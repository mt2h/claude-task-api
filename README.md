# Claude Task API

A small Express application used to demonstrate Claude Code project configuration.

## Install

```bash
npm install
```

## Run

```bash
npm start
```

The server listens on port `3000` by default. Set the `PORT` environment variable to use another one.

Tasks are stored in memory, so they are lost when the server restarts.

## Scripts

| Command                | Description                                  |
| ---------------------- | -------------------------------------------- |
| `npm start`            | Start the API server                         |
| `npm test`             | Run the Jest and Supertest suite in band     |
| `npm run lint`         | Run ESLint                                   |
| `npm run format`       | Format JS, JSON and Markdown with Prettier   |
| `npm run format:check` | Check formatting without changing files      |
| `npm run check`        | Run lint, format check and tests in sequence |

## API

A task has this shape:

```json
{
  "id": 1,
  "title": "Configure Claude Code",
  "completed": false
}
```

| Method   | Path                   | Success                    | Errors                                         |
| -------- | ---------------------- | -------------------------- | ---------------------------------------------- |
| `GET`    | `/health`              | `200` `{ "status": "ok" }` | -                                              |
| `GET`    | `/tasks`               | `200` array of tasks       | -                                              |
| `GET`    | `/tasks/count`         | `200` `{ "count": 2 }`     | -                                              |
| `GET`    | `/tasks/:id`           | `200` the task             | `404` task not found                           |
| `POST`   | `/tasks`               | `201` the created task     | `400` invalid body                             |
| `PATCH`  | `/tasks/:id/completed` | `200` the updated task     | `400` invalid id or body, `404` task not found |
| `DELETE` | `/tasks`               | `200` `{ "deleted": 2 }`   | -                                              |

Every error response is JSON with an `error` property:

```json
{
  "error": "A task title is required"
}
```

### Create a task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{ "title": "Write the README" }'
```

`POST /tasks` rejects the request with `400` when:

- the body is missing or is not valid JSON,
- `title` is missing, is not a string, or is blank after trimming,
- `title` is longer than 200 characters.

The stored title is trimmed.

### Complete a task

```bash
curl -X PATCH http://localhost:3000/tasks/1/completed \
  -H "Content-Type: application/json" \
  -d '{ "completed": true }'
```

The task id must be a positive integer and `completed` must be a boolean.

## Project structure

- `src/app.js`: Express routes and request validation. It exports the app without calling `listen`.
- `src/server.js`: starts the server.
- `src/task-service.js`: task data and business logic.
- `test/`: API tests with Jest and Supertest.
- `docs/`: documentation, including the [process diagrams](docs/proceso-validacion-post-tasks.md) of how the `POST /tasks` validation was built.
- `.claude/`: Claude Code settings, hooks and reusable skills.

## Claude Code configuration

Project rules live in `CLAUDE.md`. The `.claude/skills` folder provides these skills:

- `add-endpoint`: add a REST endpoint following the repository's architecture, validation and testing rules.
- `check-project`: run the complete quality workflow and explain any failure.
- `review-changes`: review uncommitted changes for correctness, safety, scope and tests.

## Agent workflow

Diagrams of how a task is solved, both in [`docs/proceso-validacion-post-tasks.md`](docs/proceso-validacion-post-tasks.md):

- [Process of the `POST /tasks` validation](docs/proceso-validacion-post-tasks.md): the flow applied step by step to this repository.
- [General agent model](docs/proceso-validacion-post-tasks.md#modelo-general-del-agente): the generalized flow, with the verify-and-retry loop. It is also shown below.

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. SOLICITUD DEL USUARIO                                                 │
│ Objetivo, funcionalidad, error o tarea de ingeniería recibida            │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 2. INSTRUCCIONES DEL PROYECTO   (reglas persistentes del repositorio)    │
│ • Estándares de codificación     • Requisitos de arquitectura            │
│ • Expectativas de prueba         • Restricciones de seguridad            │
│ • Criterios de finalización                                              │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 3. CONTEXTO DEL REPOSITORIO   (el agente recopila información de)        │
│ • Archivos fuente    • Pruebas          • Documentación                  │
│ • Configuración      • Historial de Git • Memoria del proyecto           │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 4. PLANIFICACIÓN   (el agente decide)                                    │
│ • Qué archivos inspeccionar      • Qué archivos modificar                │
│ • Qué comandos ejecutar          • Qué pruebas añadir                    │
│ • Cómo verificar el resultado                                            │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 5. SELECCIÓN DE HERRAMIENTAS                                             │
│ • Búsqueda, lectura y edición de archivos   • Comandos de shell          │
│ • Git     • Herramientas de prueba     • Acceso web   • Servidores MCP   │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 6. EJECUCIÓN                                                             │
│ Edita archivos, ejecuta comandos y realiza la tarea solicitada           │
└──────────────────────────────────────────────────────────────────────────┘
                                      ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 7. VERIFICACIÓN                                                          │
│ $ npm test     $ npm run lint     $ npm run build     $ git diff         │
└──────────────────────────────────────────────────────────────────────────┘
                                 ↓ si falla
┌──────────────────────────────────────────────────────────────────────────┐
│ 8. REFLEXIÓN Y REINTENTO   (solo si la verificación falla)               │
│ 1. Lee el error          2. Identifica la causa probable                 │
│ 3. Revisa la implementación                                              │
│ 4. Vuelve a ejecutar la verificación                                     │
│ ↺ regresa a la etapa 7 hasta que pase                                    │
└──────────────────────────────────────────────────────────────────────────┘
                                ↓ cuando pasa
┌──────────────────────────────────────────────────────────────────────────┐
│ 9. RESPUESTA FINAL   (el agente resume)                                  │
│ • Trabajo terminado      • Archivos cambiados   • Comandos ejecutados    │
│ • Pruebas realizadas     • Riesgos restantes                             │
└──────────────────────────────────────────────────────────────────────────┘
```
