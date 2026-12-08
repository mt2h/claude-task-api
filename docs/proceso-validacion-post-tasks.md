# Proceso: validación de `POST /tasks`

Diagrama del flujo seguido para la solicitud «Add input validation to the POST /tasks endpoint and add tests».

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. SOLICITUD DEL USUARIO                                                 │
│    "Add input validation to the POST /tasks endpoint and add tests."     │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 2. INSTRUCCIONES DEL PROYECTO   (cargadas automáticamente)               │
│    ~/.claude/CLAUDE.md  → español, cambio mínimo, resumir pruebas,       │
│                           comentarios solo si son necesarios             │
│    CLAUDE.md (repo)     → npm run check, errores JSON { error }, estado  │
│                           HTTP explícito, pruebas de éxito y de fallo    │
│    Particularidades     → body undefined en Express 5, estado en memoria │
│                           compartido, no asumir ids ni cantidades        │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 3. COLECCIÓN DE CONTEXTO DEL REPOSITORIO                                 │
│    En paralelo:                                                          │
│      Read  src/app.js           → handler actual de POST /tasks          │
│      Read  src/task-service.js  → createTask(title)                      │
│      Bash  ls test + package.json → scripts check/test/lint/format       │
│    Después:                                                              │
│      Read  test/app.test.js     → estilo de pruebas y mensajes actuales  │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 4. ANÁLISIS DE TAREAS   (huecos deducidos leyendo el código)             │
│    ✗ sin body        → desestructurar undefined → 500                    │
│    ✗ "   "           → pasa la validación y se guarda como ""            │
│    ✗ sin límite      → títulos de cualquier longitud                     │
│    ✗ JSON malformado → página HTML de Express, no JSON                   │
│    (ninguno se reprodujo ejecutando la API antes del cambio)             │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 5. PLANIFICACIÓN   (implícita: sin plan escrito ni subagentes)           │
│    • Validar en app.js (cuestión HTTP), no en el servicio                │
│    • Conservar "A task title is required" (una prueba ya lo usa)         │
│    • MAX_TITLE_LENGTH = 200   (decisión propia, pendiente de confirmar)  │
│    • Middleware de error para entity.parse.failed → 400 JSON             │
│    • describe("POST /tasks validation") con casos de éxito y de fallo    │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 6. SELECCIÓN DE HERRAMIENTAS                                             │
│    Read → leer código          Edit → cambios puntuales (no Write)       │
│    Bash → npm run check, git status, prettier, npm test                  │
│    No usadas: skill add-endpoint (es para endpoints nuevos), agentes     │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 7. EDICIÓN DE ARCHIVOS Y EJECUCIÓN DE COMANDOS                           │
│    Edit src/app.js       ×3 → handler POST, constante, middleware        │
│    Edit test/app.test.js ×1 → 14 pruebas nuevas (8 vía test.each)        │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 8. PRUEBAS Y VERIFICACIÓN                                                │
│    $ npm run check                                                       │
│      ✓ lint                                                              │
│      ✗ format:check → 7 archivos de .claude/ y CLAUDE.md                 │
│      – test         → no llegó a correr (check se detuvo antes)          │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 9. REFLEXIÓN O REINTENTO                                                 │
│    ¿El fallo es de mis cambios?                                          │
│    $ git status --short            → solo app.js y app.test.js           │
│    $ npx prettier --check src test → ✓ mis archivos formateados          │
│    $ npm test                      → ✓ 39/39                             │
│    Decisión: no formatear archivos ajenos (regla del repo)               │
│    Sin reintento de código: no falló nada de lo cambiado                 │
└──────────────────────────────────────────────────────────────────────────┘
                                     ↓
┌──────────────────────────────────────────────────────────────────────────┐
│ 10. RESPUESTA FINAL                                                      │
│    • Qué valida ahora POST /tasks y con qué mensajes                     │
│    • Decisiones abiertas: límite de 200 y middleware global              │
│    • lint ✓ · 39/39 ✓ · format:check ✗ (archivos ajenos)                │
│    • Modificados: src/app.js, test/app.test.js — sin commit              │
└──────────────────────────────────────────────────────────────────────────┘
```

## Notas de fidelidad

- La planificación (etapa 5) ocurrió dentro del razonamiento, sin plan escrito ni subagentes.
- La reflexión (etapa 9) consistió en comprobar que el fallo de `format:check` no venía de los cambios; no hubo reintento de código.
- Que los 7 archivos con fallo de formato fueran preexistentes se dedujo de `git status`; `format:check` no se ejecutó antes de editar.
