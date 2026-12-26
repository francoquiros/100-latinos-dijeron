# 100 Latinos Dijeron · Edición Navideña

Aplicación web local para jugar con dos equipos. El presentador controla la partida desde el teléfono o una computadora y el público ve el tablero en otra pantalla.

## Requisitos

- Node.js 22 o posterior y npm.
- Una computadora que actúe como servidor.
- Los dispositivos conectados a la misma red local, con comunicación entre ellos permitida.

La instalación de dependencias requiere Internet si no están disponibles en caché. Una vez instalada y compilada la aplicación, la partida funciona sin Internet.

## Iniciar la partida

Desde la carpeta del proyecto:

```bash
npm install
npm run build
npm start
```

El servidor muestra las direcciones locales disponibles. Abre estas rutas sustituyendo la dirección de ejemplo por la que aparezca en la terminal.

| Pantalla | Dirección de ejemplo |
|---|---|
| Configuración | http://192.168.1.100:3000/setup |
| Administrador | http://192.168.1.100:3000/admin |
| Presentación | http://192.168.1.100:3000/display |

En la computadora conectada al televisor, abre la presentación y pulsa **Pantalla completa**. Pulsa **Activar audio** si quieres escuchar los efectos. En el teléfono abre configuración, revisa los archivos e inicia la partida.

Si el teléfono no conecta, comprueba que ambos dispositivos estén en la misma red, que el punto de acceso permita conexiones entre dispositivos y que el firewall permita el puerto 3000. El puerto se puede cambiar con la variable de entorno `PORT`.

## Cómo jugar

1. Pulsa **Mostrar pregunta** y realiza el duelo inicial verbalmente.
2. Revela las respuestas acertadas y selecciona el equipo que toma el control.
3. Registra los errores del equipo activo. Al alcanzar el máximo, el otro equipo tiene una oportunidad de robo.
4. Selecciona una respuesta oculta para un robo exitoso o pulsa **Robo fallido**.
5. Al terminar la ronda, los puntos se asignan automáticamente con su multiplicador. Puedes revelar las respuestas restantes sin alterar el marcador.
6. Avanza hasta ver el resultado final. **Deshacer** revierte la última acción de juego, incluida la asignación automática de puntos.

Si todas las respuestas se revelan durante el duelo inicial, el presentador debe seleccionar el equipo ganador del duelo para cerrar la ronda. Un empate final se muestra como tal.

## Personalizar preguntas

Los archivos predeterminados se cargan al iniciar el servidor.

- `config/config.json` contiene título, equipos, multiplicadores, máximo de errores y opciones de sonido y robo.
- `config/questions.json` contiene las preguntas y sus respuestas en el orden de las rondas.

También se pueden reemplazar los archivos desde la pantalla de configuración. Los archivos cargados se guardan en el estado de la aplicación y no sobrescriben los originales. Para cambiar la configuración de una partida activa, reiníciala primero.

Ejemplo de pregunta:

```json
[
  {
    "id": "q01",
    "question": "¿Qué no puede faltar en una cena navideña?",
    "answers": [
      {"text": "Tamales", "points": 60},
      {"text": "Rompope", "points": 40}
    ]
  }
]
```

Debe haber al menos una pregunta por ronda, con IDs únicos y al menos una respuesta por pregunta. Los puntos deben ser enteros positivos y sumar como máximo 100 por pregunta. Una suma menor produce una advertencia. Las respuestas se ordenan por puntos de mayor a menor. Las preguntas de ejemplo tienen puntuaciones ilustrativas.

Con `includeStealAnswerPoints` activado, un robo exitoso suma los puntos de la respuesta del robo antes de aplicar el multiplicador. Si está desactivado, el equipo que roba recibe únicamente los puntos acumulados antes del robo, multiplicados por el valor de la ronda.

## Guardado y recuperación

El servidor guarda cada acción válida en `data/game-state.json` mediante reemplazo atómico. Al reiniciar el servidor, la pantalla de configuración ofrece recuperar la partida con sus preguntas y reglas guardadas. También permite descartarla e iniciar otra. `GAME_DATA_DIR` permite cambiar el directorio de persistencia.

La presentación recibe únicamente los datos públicos de la ronda. Las respuestas ocultas y las preguntas futuras permanecen en el servidor para los clientes de presentación.

## Desarrollo

```bash
npm run dev
npm run typecheck
npm test
npm run build
```

En desarrollo, abre http://localhost:5173. Vite reenvía las solicitudes al servidor de desarrollo en el puerto 3000. Para acceder desde otro dispositivo durante el desarrollo, utiliza la IP de la computadora y el puerto 5173.

Para las pruebas de navegador:

```bash
npx playwright install chromium
npm run test:e2e
```

Las pruebas de navegador compilan la aplicación y arrancan un servidor de prueba en el puerto 4173 con un directorio de datos temporal.

## Estructura

- `client/` contiene las pantallas React y los estilos.
- `server/src/engine/` contiene las reglas del juego independientes del servidor HTTP.
- `server/src/` contiene Express, Socket.IO, carga de archivos y persistencia.
- `shared/` contiene los tipos y esquemas Zod.
- `tests/` contiene pruebas unitarias y de navegador.
- `PRD.md` contiene los requisitos del proyecto.

## Red de confianza

El MVP no incluye autenticación. Cualquier persona con acceso a la red puede abrir el administrador y controlar la partida. No expongas el servidor a Internet ni lo uses en redes no confiables.
