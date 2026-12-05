# Instrucciones de la API de tareas de Claude

## Propósito del proyecto

Este repositorio contiene una pequeña API REST para la gestión de tareas. Se utiliza para demostrar el desarrollo de software seguro y estructurado asistido por IA.

## Tecnología

- Node.js
- Express
- Módulos CommonJS
- Jest
- Supertest
- ESLint
- Prettier

## Estructura del proyecto

- `src/app.js`: rutas de Express y validación de solicitudes
- `src/server.js`: inicio de la aplicación
- `src/task-service.js`: datos de las tareas y lógica de negocio
- `test/`: pruebas automatizadas de la API
- `.claude/`: configuración de Claude Code, hooks y skills reutilizables

## Comandos requeridos

Antes de dar por terminado cualquier cambio en el código, ejecuta:

```bash
npm run check
```

Usa estos comandos cuando sea necesario:

```bash
npm test
npm run lint
npm run format
npm run format:check
```

Para ejecutar una sola prueba: `npm test -- -t "nombre de la prueba"`.

## Estándares de codificación

- Usa la sintaxis CommonJS con `require` y `module.exports`.
- Usa una sangría de dos espacios.
- Usa punto y coma.
- Usa nombres descriptivos.
- Mantén pequeños los manejadores de rutas.
- Coloca la lógica de negocio reutilizable en módulos de servicio.
- Devuelve las respuestas de error en JSON con una propiedad `error`.
- Usa códigos de estado HTTP explícitos.
- No añadas dependencias a menos que el usuario las apruebe.
- No modifiques archivos que no estén relacionados con la tarea.

## Estándares de pruebas

- Añade pruebas para cada endpoint nuevo.
- Añade pruebas para los casos de éxito y de fallo.
- Prefiere las pruebas a nivel de API con Supertest.
- No elimines pruebas solo para que la suite pase.
- Ejecuta la suite completa después de hacer cambios.

## Estándares de Git

- Revisa `git diff` antes de completar una tarea.
- No confirmes secretos.
- No confirmes archivos `.env`.
- No reescribas el historial de Git.
- No hagas push de ramas a menos que se te pida explícitamente.

## Requisitos de finalización

Una tarea se considera completada solo cuando:

- Se ha implementado el comportamiento solicitado.
- Se han añadido o actualizado las pruebas pertinentes.
- Todas las pruebas pasan.
- El lint pasa.
- Las comprobaciones de formato pasan.
- La respuesta final enumera los archivos modificados.

## Particularidades del repositorio

- `src/app.js` exporta la app sin llamar a `listen`; las pruebas la importan directamente. No abras un puerto desde ese archivo.
- Las tareas viven en un arreglo en memoria compartido por todo el módulo y nada lo reinicia entre pruebas. Por eso Jest corre con `--runInBand`; las pruebas nuevas no deben asumir una cantidad de tareas ni un `id` concreto.
- Los globals de ESLint están declarados a mano en `eslint.config.js`. Usar uno nuevo (`beforeEach`, `afterEach`, `__dirname`, ...) hace fallar el lint hasta añadirlo ahí.
- Prettier también comprueba Markdown y JSON, así que los cambios en documentación y configuración deben quedar formateados.
- En Express 5, `request.body` es `undefined` cuando la petición no trae cuerpo; valídalo antes de desestructurarlo.

# Reglas del código fuente
 
Estas instrucciones se aplican a los archivos dentro de `src/` .
 
## Arquitectura
 
- Mantén las cuestiones relacionadas con HTTP en `app.js` .  
- Mantén el inicio del servidor en `server.js` .  
- Mantenga la lógica de negocio en los módulos de servicio . 
- No coloque código de prueba dentro de los archivos fuente .  
- Evite el estado mutable global cuando sea práctico .   
 
## Requisitos de ruta
 
Cada nueva ruta debe : 
 
1. Validar sus entradas . 
2. Devuelve un estado HTTP explícito . 
3. Devuelve JSON . 
4. Gestionar los recursos faltantes . 
5. Disponer de las pruebas de API correspondientes . 
 
## Formato de respuesta de error
 
Utilice esta estructura : 
 
```json
{
  "error": "Mensaje claro y legible para humanos"
}
 
```

# Reglas de la prueba
 
Estas instrucciones se aplican a los archivos dentro de `test/`.
 
- Utiliza Jest y Supertest.
- Utilice nombres descriptivos para las pruebas.
- Organiza el comportamiento relacionado con `describe` .
- Pruebe tanto el comportamiento esperado como el comportamiento de error.
- No dependa del orden de ejecución de las pruebas.
- No utilice servicios externos reales.
- Mantén los datos de prueba pequeños y comprensibles.
- Verifique tanto los códigos de estado HTTP como los cuerpos de las respuestas.
- No debilite las afirmaciones para que las pruebas se superen.