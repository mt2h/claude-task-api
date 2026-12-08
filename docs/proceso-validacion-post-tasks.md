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

## Modelo general del agente

Versión generalizada y complementaria del flujo anterior: qué contiene cada componente y cómo funciona el ciclo de verificación y reintento.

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
