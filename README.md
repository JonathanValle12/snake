# 🐍 Snake

Juego de la serpiente hecho con **JavaScript puro** (sin librerías), dibujado en un `<canvas>`. Tiene tres dificultades, modo sin paredes, colores para la serpiente, sonidos y puntuación máxima guardada en el navegador.

## Características

- Tres dificultades: **fácil**, **normal** y **difícil**
- **Modo sin paredes**: la serpiente aparece por el lado contrario al salirse del tablero
- 6 colores para la serpiente (el color se aplica a toda la interfaz)
- Cuadrícula activable y desactivable
- Sonidos al moverse, comer y perder, con botón para silenciarlos
- Cuenta atrás de 3 segundos antes de empezar
- Menú de opciones que pausa la partida y la reanuda donde se quedó
- Puntuación máxima guardada con `localStorage`

## Controles

| Acción | Teclas |
| --- | --- |
| Izquierda | `←` o `A` |
| Arriba | `↑` o `W` |
| Derecha | `→` o `D` |
| Abajo | `↓` o `S` |
| Cerrar Opciones | `Esc` |

## Cómo ejecutarlo

El proyecto usa módulos ES (`import` / `export`), así que **no funciona abriendo `index.html` directamente** con doble clic. Hay que servirlo desde un servidor local:

```bash
# Opción 1: con Node
npx serve

# Opción 2: con Python
python3 -m http.server 8000
```

También vale la extensión **Live Server** de VS Code. Después abre la dirección que te indique (por ejemplo `http://localhost:3000`).

## Estructura del proyecto

```
├── index.html        # Estructura de la página y menús
├── snake.js          # Punto de entrada: crea el juego y conecta los botones
├── game.js           # Lógica del juego (movimiento, colisiones, comida, sonidos)
├── popups.js         # Menús: inicio, fin, puntuaciones y opciones
├── directions.js     # Constantes de dirección
├── css/
│   └── style.css     # Estilos
├── img/              # Imágenes (manzana y fondos)
├── sonidos/          # Efectos de sonido
└── doc/              # Documentación de la clase Game
```

## Cómo funciona

- **Bucle de juego:** un `setInterval` mueve la serpiente una casilla por tick. La velocidad depende de la dificultad (160 ms, 100 ms y 70 ms).
- **Cola de giros:** las teclas no cambian la dirección al instante, sino que se guardan en una cola de máximo 2 giros y se aplica uno por tick. Cada giro se valida contra el anterior, así que pulsar dos teclas muy rápido no hace que la serpiente se choque consigo misma.
- **Colisiones:** se comprueba el choque con las paredes y con el cuerpo. La cabeza puede ocupar la casilla de la cola cuando la serpiente no come, porque la cola se mueve en ese mismo tick.
- **Comida:** aparece siempre en una casilla libre. Si la serpiente llena todo el tablero, la partida termina.
- **Cuenta atrás:** la gestiona la clase `Game` y los menús solo muestran el número. Si abres Opciones a mitad de cuenta, continúa desde donde estaba.
- **Separación de responsabilidades:** `Game` no conoce los menús. Avisa de que ha terminado la partida con el callback `onGameOver`, y `Popups` se encarga de mostrar la pantalla de fin.

## Tecnologías

- HTML, CSS (con anidamiento) y JavaScript (módulos ES)
- Canvas API
- [Font Awesome](https://fontawesome.com/) para los iconos

## Posibles mejoras

- Controles táctiles para móvil
- Tecla de pausa durante la partida
- Tabla con varias puntuaciones, no solo la máxima
- Modelar el estado del juego con un único valor (`inicio`, `cuenta`, `jugando`, `pausa`, `fin`) en lugar de varios booleanos