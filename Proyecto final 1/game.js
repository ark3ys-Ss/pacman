// Configuración del juego
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const levelElement = document.getElementById('level');
const gameOverElement = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');

// Variables del juego
let score = 1000000000000;
let lives = 9999999;
let level = 1;
let gameRunning = true;

// Tamaño de las celdas del laberinto
const cellSize = 20;
const rows = canvas.height / cellSize;
const cols = canvas.width / cellSize;

// Laberinto (0 = camino, 1 = pared)
const maze = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,0,1],
    [1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Puntos (dots) en el laberinto
let dots = [];

// Pacman
const pacman = {
    x: 1 * cellSize + cellSize / 2,
    y: 1 * cellSize + cellSize / 2,
    radius: cellSize / 2,
    speed: 3,
    direction: { x: 0, y: 0 },
    nextDirection: { x: 0, y: 0 },
    mouthOpen: 0,
    mouthSpeed: 0.2,
    maxMouthOpen: 0.7
};

// Fantasmas
const ghosts = [
    {
        x: 14 * cellSize + cellSize / 2,
        y: 5 * cellSize + cellSize / 2,
        radius: cellSize / 2,
        speed: 2,
        direction: { x: 1, y: 0 },
        color: '#FF0000' // Rojo
    },
    {
        x: 15 * cellSize + cellSize / 2,
        y: 5 * cellSize + cellSize / 2,
        radius: cellSize / 2,
        speed: 1.8,
        direction: { x: -1, y: 0 },
        color: '#00FFFF' // Cian
    },
    {
        x: 13 * cellSize + cellSize / 2,
        y: 5 * cellSize + cellSize / 2,
        radius: cellSize / 2,
        speed: 1.5,
        direction: { x: 0, y: 1 },
        color: '#FFB8FF' // Rosa
    }
];

// Inicializar puntos
function initializeDots() {
    dots = [];
    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            if (maze[row][col] === 0) {
                dots.push({
                    x: col * cellSize + cellSize / 2,
                    y: row * cellSize + cellSize / 2,
                    radius: 3,
                    collected: false
                });
            }
        }
    }
}

// Dibujar laberinto
function drawMaze() {
    ctx.fillStyle = '#0000AA';
    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            if (maze[row][col] === 1) {
                ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
            }
        }
    }
}

// Dibujar puntos
function drawDots() {
    ctx.fillStyle = '#FFFFFF';
    dots.forEach(dot => {
        if (!dot.collected) {
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

// Dibujar Pacman
function drawPacman() {
    ctx.save();
    ctx.translate(pacman.x, pacman.y);
    
    // Rotar según la dirección
    let angle = 0;
    if (pacman.direction.x === 1) angle = 0;
    else if (pacman.direction.x === -1) angle = Math.PI;
    else if (pacman.direction.y === -1) angle = Math.PI * 1.5;
    else if (pacman.direction.y === 1) angle = Math.PI * 0.5;
    
    ctx.rotate(angle);
    
    // Dibujar Pacman con boca animada
    ctx.fillStyle = '#FFFF00';
    ctx.beginPath();
    ctx.arc(0, 0, pacman.radius, pacman.mouthOpen, Math.PI * 2 - pacman.mouthOpen);
    ctx.lineTo(0, 0);
    ctx.fill();
    
    ctx.restore();
    
    // Animar la boca
    pacman.mouthOpen += pacman.mouthSpeed;
    if (pacman.mouthOpen > pacman.maxMouthOpen || pacman.mouthOpen < 0) {
        pacman.mouthSpeed = -pacman.mouthSpeed;
    }
}

// Dibujar fantasmas
function drawGhosts() {
    ghosts.forEach(ghost => {
        // Cuerpo del fantasma
        ctx.fillStyle = ghost.color;
        ctx.beginPath();
        ctx.arc(ghost.x, ghost.y - 2, ghost.radius, Math.PI, 0, false);
        ctx.lineTo(ghost.x + ghost.radius, ghost.y + ghost.radius - 2);
        
        // Patas del fantasma
        for (let i = 0; i < 3; i++) {
            ctx.lineTo(ghost.x + ghost.radius - (i * 8), ghost.y + ghost.radius - 2);
            ctx.lineTo(ghost.x + ghost.radius - (i * 8) - 4, ghost.y + ghost.radius + 3);
        }
        
        ctx.lineTo(ghost.x - ghost.radius, ghost.y + ghost.radius - 2);
        ctx.closePath();
        ctx.fill();
        
        // Ojos del fantasma
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(ghost.x - 5, ghost.y - 5, 4, 0, Math.PI * 2);
        ctx.arc(ghost.x + 5, ghost.y - 5, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Pupilas
        ctx.fillStyle = 'blue';
        let pupilOffsetX = ghost.direction.x * 2;
        let pupilOffsetY = ghost.direction.y * 2;
        ctx.beginPath();
        ctx.arc(ghost.x - 5 + pupilOffsetX, ghost.y - 5 + pupilOffsetY, 2, 0, Math.PI * 2);
        ctx.arc(ghost.x + 5 + pupilOffsetX, ghost.y - 5 + pupilOffsetY, 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Verificar colisión con paredes
function checkWallCollision(x, y) {
    const col = Math.floor(x / cellSize);
    const row = Math.floor(y / cellSize);
    
    if (row < 0 || row >= maze.length || col < 0 || col >= maze[0].length) {
        return true;
    }
    
    return maze[row][col] === 1;
}

// Actualizar Pacman
function updatePacman() {
    // Intentar cambiar dirección si hay una siguiente dirección pendiente
    if (pacman.nextDirection.x !== 0 || pacman.nextDirection.y !== 0) {
        const nextX = pacman.x + pacman.nextDirection.x * pacman.speed;
        const nextY = pacman.y + pacman.nextDirection.y * pacman.speed;
        
        if (!checkWallCollision(nextX, nextY)) {
            pacman.direction.x = pacman.nextDirection.x;
            pacman.direction.y = pacman.nextDirection.y;
            pacman.nextDirection.x = 0;
            pacman.nextDirection.y = 0;
        }
    }
    
    // Mover Pacman
    const nextX = pacman.x + pacman.direction.x * pacman.speed;
    const nextY = pacman.y + pacman.direction.y * pacman.speed;
    
    if (!checkWallCollision(nextX, nextY)) {
        pacman.x = nextX;
        pacman.y = nextY;
    }
    
    // Comer puntos
    dots.forEach(dot => {
        if (!dot.collected) {
            const dx = pacman.x - dot.x;
            const dy = pacman.y - dot.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < pacman.radius + dot.radius) {
                dot.collected = true;
                score += 10;
                scoreElement.textContent = score;
                
                // Verificar si se ganó el nivel
                if (dots.every(d => d.collected)) {
                    levelUp();
                }
            }
        }
    });
}

// Actualizar fantasmas
function updateGhosts() {
    ghosts.forEach(ghost => {
        // Movimiento simple de los fantasmas
        const nextX = ghost.x + ghost.direction.x * ghost.speed;
        const nextY = ghost.y + ghost.direction.y * ghost.speed;
        
        if (checkWallCollision(nextX, nextY) || Math.random() < 0.02) {
            // Cambiar dirección aleatoriamente
            const directions = [
                { x: 1, y: 0 }, { x: -1, y: 0 },
                { x: 0, y: 1 }, { x: 0, y: -1 }
            ];
            
            const validDirections = directions.filter(dir => {
                const testX = ghost.x + dir.x * ghost.speed;
                const testY = ghost.y + dir.y * ghost.speed;
                return !checkWallCollision(testX, testY);
            });
            
            if (validDirections.length > 0) {
                const randomDir = validDirections[Math.floor(Math.random() * validDirections.length)];
                ghost.direction = randomDir;
            }
        } else {
            ghost.x = nextX;
            ghost.y = nextY;
        }
        
        // Verificar colisión con Pacman
        const dx = pacman.x - ghost.x;
        const dy = pacman.y - ghost.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < pacman.radius + ghost.radius) {
            loseLife();
        }
    });
}

// Subir de nivel
function levelUp() {
    level++;
    levelElement.textContent = level;
    
    // Aumentar dificultad
    ghosts.forEach(ghost => {
        ghost.speed += 0.2;
    });
    
    // Reiniciar posiciones
    pacman.x = 1 * cellSize + cellSize / 2;
    pacman.y = 1 * cellSize + cellSize / 2;
    pacman.direction = { x: 0, y: 0 };
    pacman.nextDirection = { x: 0, y: 0 };
    
    ghosts[0].x = 14 * cellSize + cellSize / 2;
    ghosts[0].y = 5 * cellSize + cellSize / 2;
    ghosts[1].x = 15 * cellSize + cellSize / 2;
    ghosts[1].y = 5 * cellSize + cellSize / 2;
    ghosts[2].x = 13 * cellSize + cellSize / 2;
    ghosts[2].y = 5 * cellSize + cellSize / 2;
    
    initializeDots();
}

// Perder vida
function loseLife() {
    lives--;
    livesElement.textContent = lives;
    
    if (lives <= 0) {
        gameOver();
    } else {
        // Reiniciar posiciones
        pacman.x = 1 * cellSize + cellSize / 2;
        pacman.y = 1 * cellSize + cellSize / 2;
        pacman.direction = { x: 0, y: 0 };
        pacman.nextDirection = { x: 0, y: 0 };
        
        ghosts.forEach(ghost => {
            ghost.x = (13 + Math.random() * 3) * cellSize + cellSize / 2;
            ghost.y = 5 * cellSize + cellSize / 2;
        });
    }
}

// Game Over
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'block';
}

// Reiniciar juego
function restartGame() {
    score = 0;
    lives = 3;
    level = 1;
    gameRunning = true;
    
    scoreElement.textContent = score;
    livesElement.textContent = lives;
    levelElement.textContent = level;
    
    gameOverElement.style.display = 'none';
    
    // Reiniciar posiciones
    pacman.x = 1 * cellSize + cellSize / 2;
    pacman.y = 1 * cellSize + cellSize / 2;
    pacman.direction = { x: 0, y: 0 };
    pacman.nextDirection = { x: 0, y: 0 };
    
    ghosts.forEach((ghost, index) => {
        ghost.x = (13 + index) * cellSize + cellSize / 2;
        ghost.y = 5 * cellSize + cellSize / 2;
        ghost.speed = 2 - index * 0.2;
    });
    
    initializeDots();
}

// Bucle principal del juego
function gameLoop() {
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Dibujar elementos
    drawMaze();
    drawDots();
    drawPacman();
    drawGhosts();
    
    // Actualizar elementos si el juego está corriendo
    if (gameRunning) {
        updatePacman();
        updateGhosts();
    }
    
    // Solicitar siguiente frame
    requestAnimationFrame(gameLoop);
}

// Control por teclado
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    switch(e.key) {
        case 'ArrowUp':
            pacman.nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown':
            pacman.nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft':
            pacman.nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight':
            pacman.nextDirection = { x: 1, y: 0 };
            break;
    }
});

// Botón de reinicio
restartButton.addEventListener('click', restartGame);

// Inicializar juego
initializeDots();
gameLoop();