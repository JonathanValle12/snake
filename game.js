import DIRECTIONS from "./directions.js";

const DIFICULTADES = {
	fácil: 160,
	normal: 100,
	difícil: 70
}

// Qué dirección hace cada tecla
const TECLAS = {
	arrowleft: DIRECTIONS.LEFT,
	a: DIRECTIONS.LEFT,
	arrowup: DIRECTIONS.UP,
	w: DIRECTIONS.UP,
	arrowright: DIRECTIONS.RIGHT,
	d: DIRECTIONS.RIGHT,
	arrowdown: DIRECTIONS.DOWN,
	s: DIRECTIONS.DOWN
};

const OPUESTAS = {
	[DIRECTIONS.LEFT]: DIRECTIONS.RIGHT,
	[DIRECTIONS.RIGHT]: DIRECTIONS.LEFT,
	[DIRECTIONS.UP]: DIRECTIONS.DOWN,
	[DIRECTIONS.DOWN]: DIRECTIONS.UP
}

// Máximo de giros guardados mientras la serpiente aún no se ha movido
const MAX_GIROS_EN_COLA = 2;

// Segundos de cuenta atrás antes de que la serpiente empiece a moverse
const SEGUNDOS_CUENTA_ATRAS = 3;

class Game {


	constructor(width, height, amount, containerId) {
		// Dimensiones y configuración inicial
		this.width = width;
		this.height = height;
		this.amount = amount;
		this.containerId = containerId;

		// Estado del Juego
		this.speed = DIFICULTADES.normal;
		this.isPlaying = false;
		this.isGameOver = false;
		this.paused = false;
		this.isStarting = false;
		this.directionQueue = [];

		// Configuración Visual
		this.noWalls = false;
		this.showGrid = true;
		this.snakeColor = {
			fill: "#10b981",
			stroke: "#059669"
		};

		// Funciones extra (Las uso desde snake.js y popups.js)
		this.onGameOver = null;
		this.onCountdown = null; // Recibe el número de la cuenta atrás (0 = terminó)
		this.countdown = 0;

		this.initCanvas();
		this.initSounds();

		// El listener se añade una sola vez, no en cada partida
		this.handleKeydown = this.input.bind(this);
		document.addEventListener("keydown", this.handleKeydown);

	}

	// La partida está empezada y no ha terminado (incluye la cuenta atrás)
	get enCurso() {
		return (this.isPlaying || this.isStarting) && !this.isGameOver;
	}

	/* Getters */
	get cellSizeX() {
		return this.width / this.amount;
	}

	get cellSizeY() {
		return this.height / this.amount;
	}

	/* Configuración */
	setDifficulty(dificultad) {
		this.dificultad = dificultad;

		this.speed = DIFICULTADES[dificultad] || DIFICULTADES.normal;

		// Reinicia solo si el juego ya está en curso
		if (this.isPlaying && !this.paused) {
			clearInterval(this.gameInterval);
			this.gameInterval = setInterval(this.step.bind(this), this.speed);
		}
	}

	setNoWalls(estado) {
		this.noWalls = estado;
	}

	setSnakeColor(fill, stroke) {
		this.snakeColor.fill = fill;
		this.snakeColor.stroke = stroke;
	}

	/* Inicialización */
	initCanvas() {
		this.canvas = document.createElement("canvas");
		this.canvas.id = "snakeCanvas";
		this.canvas.width = this.width;
		this.canvas.height = this.height;
		document.getElementById(this.containerId).appendChild(this.canvas);
		this.context = this.canvas.getContext("2d");
	}

	initSounds() {
		this.sonidos = {
			movimiento: new Audio('sonidos/mover.mp3'),
			comer: new Audio('sonidos/comer.mp3'),
			perder: new Audio('sonidos/fin-juego.mp3')
		};

		this.sonidos.movimiento.volume = 0.4;
	}

	loadAssets() {
		const dibujar = () => {
			this.clear();
			this.drawSnake();
			this.drawFood();
		};

		if (this.foodImage) return dibujar();

		this.loadImage('img/manzana.png', (image) => {
			this.foodImage = image;
			dibujar();
		});
	}

	loadImage(src, callback) {
		const image = new Image();
		image.onload = () => callback(image);
		image.src = src;
	}

	/* Funciones Visuales */
	drawGrid() {

		const { cellSizeX, cellSizeY } = this;
		const ctx = this.context;

		// Fondo Base
		ctx.fillStyle = "#0f172a";
		ctx.fillRect(0, 0, this.width, this.height);

		if (this.showGrid) {
			ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
			ctx.lineWidth = 1;

			// Dibuja lineas verticales
			for (let x = 0; x <= this.width; x += cellSizeX) {
				ctx.beginPath();
				ctx.moveTo(x, 0);
				ctx.lineTo(x, this.height);
				ctx.stroke();
			}

			// Dibuja lineas horizontales
			for (let y = 0; y <= this.height; y += cellSizeY) {
				ctx.beginPath();
				ctx.moveTo(0, y);
				ctx.lineTo(this.width, y);
				ctx.stroke();
			}
		}
	}

	drawSquare(x, y, color) {

		const { cellSizeX, cellSizeY } = this;
		this.context.fillStyle = color;
		this.context.fillRect(x * cellSizeX, y * cellSizeY, cellSizeX, cellSizeY);
	}

	drawSnake() {

		const { cellSizeX, cellSizeY } = this;

		this.snake.forEach(({ x, y }, index) => {
			const fill = this.snakeColor.fill || "#10b981";
			const stroke = this.snakeColor.stroke || "#10b981";

			this.context.fillStyle = fill;
			this.context.fillRect(x * cellSizeX, y * cellSizeY, cellSizeX, cellSizeY);

			// Dibuja borde solo en las partes del cuerpo, no en la cabeza
			if (index !== 0) {
				this.context.strokeStyle = stroke;
				this.context.lineWidth = 2;
				this.context.strokeRect(x * cellSizeX + 1, y * cellSizeY + 1, cellSizeX - 2, cellSizeY - 2);
			}

		});
	}

	drawFood() {

		const { cellSizeX, cellSizeY } = this;

		if (this.foodImage) {
			const imageWidth = cellSizeX * 1;
			const imageHeight = cellSizeY * 1;

			// Centrar la imagen de la comida
			const drawX = this.food.x * cellSizeX + (cellSizeX - imageWidth) / 2;
			const drawY = this.food.y * cellSizeY + (cellSizeY - imageHeight) / 2;

			this.context.drawImage(
				this.foodImage,
				drawX,
				drawY,
				imageWidth,
				imageHeight
			);
		} else {
			this.drawSquare(this.food.x, this.food.y, "#ec1337ff");
		}
	}

	clear() {
		this.drawGrid();
	}


	/***  LOGICA DEL JUEGO ***/
	initSnake() {
		this.snake = [];
		// Inicia en la primera columna y fila central
		this.snake.push({ x: 0, y: Math.floor(this.amount / 2) });
	}

	newTile() {

		const { x, y } = this.snake[0];

		const movement = {
			[DIRECTIONS.LEFT]: { x: -1, y: 0 },
			[DIRECTIONS.RIGHT]: { x: 1, y: 0 },
			[DIRECTIONS.UP]: { x: 0, y: -1 },
			[DIRECTIONS.DOWN]: { x: 0, y: 1 },
		};

		const move = movement[this.direction];
		return { x: x + move.x, y: y + move.y };
	}

	collides(x, y) {
		// Comprueba si la nueva cabeza colisiona con algunas partes del cuerpo
		return this.snake.some((segment) => segment.x === x && segment.y === y);
	}

	// Devuelve false si no queda ninguna casilla libre (la serpiente llena el tablero)
	addFood() {

		const libres = [];

		for (let x = 0; x < this.amount; x++) {
			for (let y = 0; y < this.amount; y++) {
				if (!this.collides(x, y)) libres.push({ x, y });
			}
		}

		if (libres.length === 0) return false;

		this.food = libres[Math.floor(Math.random() * libres.length)];
		return true;
	}

	moveToOppositeSide(newHead) {
		// Rebota tipo Pac-Man si atraviea bordes
		if (newHead.x < 0) newHead.x = this.amount - 1;
		if (newHead.x >= this.amount) newHead.x = 0;
		if (newHead.y < 0) newHead.y = this.amount - 1;
		if (newHead.y >= this.amount) newHead.y = 0;
	}

	isOutsideGameArea(newHead) {
		return (newHead.x < 0 || newHead.x >= this.amount || newHead.y < 0 || newHead.y >= this.amount);
	}

	step() {

		// Se aplica el siguiente giro guardado (si hay)
		if (this.directionQueue.length > 0) {
			this.direction = this.directionQueue.shift();
		}

		const newHead = this.newTile();

		if (this.noWalls) {
			this.moveToOppositeSide(newHead);
		} else if (this.isOutsideGameArea(newHead)) {
			return this.handleGameOver();
		}

		const comiendo = this.food.x === newHead.x && this.food.y === newHead.y;

		// Si no come, la cola se mueve y su casilla queda libre, así que no cuenta como choque
		const cuerpo = comiendo ? this.snake : this.snake.slice(0, -1);
		if (cuerpo.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
			return this.handleGameOver();
		}

		this.snake.unshift(newHead);

		if (comiendo) {
			this.playSound("comer");
			this.score++;
			document.getElementById("puntuacion").innerText = this.score;

			// Sin casillas libres no se puede poner más comida: el tablero está lleno
			if (!this.addFood()) return this.handleGameOver();
		} else {
			this.snake.pop();
		}

		this.clear();
		this.drawSnake();
		this.drawFood();
	}

	/*** CONTROL DEL JUEGO ***/
	start() {
		this.stop();
		this.paused = false;
		this.isGameOver = false;

		this.speed = DIFICULTADES[this.dificultad] || DIFICULTADES.normal;

		this.initSnake();
		this.direction = DIRECTIONS.RIGHT;
		this.score = 0;
		this.addFood();
		this.loadAssets();

		this.startWithDelay();
	}

	stop(pauseOnly = false) {
		clearInterval(this.gameInterval);
		clearInterval(this.countdownInterval);

		this.paused = true;

		if (!pauseOnly) {
			this.isPlaying = false;
			this.isStarting = false;
		}
	}

	resume() {
		if (this.enCurso && this.paused) {

			const desde = this.isStarting ? this.countdown : SEGUNDOS_CUENTA_ATRAS;

			this.paused = false;
			this.isPlaying = false;

			this.startWithDelay(desde);
		}
	}

	playSound(nombre, onEnded) {
		const sound = this.sonidos?.[nombre];

		if (sound) {
			const instancia = sound.cloneNode();
			instancia.volume = sound.muted ? 0 : sound.volume;
			instancia.currentTime = 0;

			if (typeof onEnded === "function") {
				instancia.onended = onEnded;
			}

			instancia.play().catch(() => {
				if (typeof onEnded === "function") onEnded();
			})
		}
	}

	handleGameOver() {
		clearInterval(this.gameInterval);
		clearInterval(this.countdownInterval);
		this.isGameOver = true;
		this.isPlaying = false;
		this.isStarting = false;
		this.paused = false;

		if (this.sonidos?.perder) {
			this.playSound("perder", () => {
				if (this.onGameOver) this.onGameOver();
			});
		} else if (this.onGameOver) this.onGameOver();

	}

	input(e) {

		if (!this.isPlaying || this.paused || this.isGameOver) return;

		const nueva = TECLAS[e.key.toLowerCase()];
		if (!nueva) return;

		// Evita que las flechas muevan la página
		e.preventDefault();

		// Se compara con el último giro guardado; si no hay, con la dirección actual
		const ultima = this.directionQueue.at(-1) ?? this.direction;

		if (nueva === ultima || nueva === OPUESTAS[ultima]) return;
		if (this.directionQueue.length >= MAX_GIROS_EN_COLA) return;

		this.directionQueue.push(nueva);

		if (this.sonidos?.movimiento) {
			this.playSound("movimiento");
		}
	}

	startWithDelay(desde = SEGUNDOS_CUENTA_ATRAS) {
		clearInterval(this.countdownInterval);

		this.isStarting = true;
		this.countdown = desde;
		this.onCountdown?.(this.countdown);

		this.countdownInterval = setInterval(() => {
			this.countdown--;

			if (this.countdown > 0) {
				this.onCountdown?.(this.countdown);
				return;
			}

			clearInterval(this.countdownInterval);
			this.isStarting = false;
			this.isPlaying = true;
			this.onCountdown?.(0);
			this.gameInterval = setInterval(this.step.bind(this), this.speed);
		}, 1000);
	}
}

export default Game;