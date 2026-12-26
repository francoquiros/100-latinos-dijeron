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

En la computadora conectada al televisor, abre la presentación y pulsa **Pantalla completa**. El tablero reproduce los efectos cuando los sonidos están habilitados en la partida. Si el navegador los bloquea hasta que interactúes con la página, haz clic en el tablero. En el teléfono abre **Configuración → Ajustes**, elige la cantidad de rondas, guarda e inicia la partida. El servidor sortea ese número de preguntas sin repetirlas.

Si el teléfono no conecta, comprueba que ambos dispositivos estén en la misma red, que el punto de acceso permita conexiones entre dispositivos y que el firewall permita el puerto 3000. El puerto se puede cambiar con la variable de entorno `PORT`.

## Cómo jugar

1. Pulsa **Mostrar pregunta** y realiza el duelo inicial verbalmente.
2. Revela las respuestas acertadas y selecciona el equipo que toma el control.
3. Registra los errores del equipo activo. El tablero muestra por un momento una X por cada error acumulado en la ronda. Al alcanzar el máximo, el otro equipo tiene una oportunidad de robo.
4. Selecciona una respuesta oculta para un robo exitoso o pulsa **Robo fallido**.
5. Al terminar la ronda, los puntos se asignan automáticamente con su multiplicador. Puedes revelar las respuestas restantes sin alterar el marcador.
6. Avanza hasta ver el resultado final. **Deshacer** revierte la última acción de juego, incluida la asignación automática de puntos.

Si todas las respuestas se revelan durante el duelo inicial, el presentador debe seleccionar el equipo ganador del duelo para cerrar la ronda. Un empate final se muestra como tal.

## Personalizar preguntas

Los archivos predeterminados se cargan al iniciar el servidor.

- `config/config.json` contiene título, equipos, multiplicadores, máximo de errores y opciones de sonido y robo.
- `config/questions.json` contiene el banco de preguntas y sus respuestas.

En **Ajustes**, indica hasta qué ronda llega cada rango y qué multiplicador usa. El siguiente rango empieza en la ronda siguiente y el último se aplica hasta el final. Reducir o ampliar la partida no mueve los límites. En JSON se usan `roundCount` y `roundMultiplierRanges`. Cada rango tiene `through` (última ronda, incluida) y `multiplier`. El último rango lleva `"through": null`. Los archivos antiguos con `roundMultipliers` todavía se pueden cargar y se convierten a rangos al guardar desde Ajustes.

Para cambiar la configuración de una partida activa, reiníciala primero.

Desde **Configuración → Ajustes** puedes editar los nombres de los equipos, el título, los multiplicadores, el límite de errores y las opciones de robo y sonido. Esos ajustes se guardan para nuevas partidas y el archivo `config/config.json` conserva los valores predeterminados.

Ahí también puedes elegir un tema de colores. Cada opción muestra sus colores primario, secundario y de acento. La configuración y el tablero usan el tema guardado de la partida.

En **Configuración → Ver preguntas** puedes editar el banco y descargar una copia en JSON. Para guardar desde el editor, cada pregunta debe sumar 100 puntos. **Guardar para la partida** usa ese banco en la próxima partida y vuelve al predeterminado al reiniciarla. **Guardar como predeterminado** conserva el banco en el estado del servidor para futuras partidas. El archivo `config/questions.json` queda disponible como banco inicial.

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

Puedes elegir desde una ronda hasta el total de preguntas disponibles. Cada pregunta debe tener un ID único y al menos una respuesta. Los puntos deben ser enteros positivos y sumar como máximo 100 por pregunta. Una suma menor produce una advertencia. Las respuestas se ordenan por puntos de mayor a menor.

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
