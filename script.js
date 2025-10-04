// --- Game Elements ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('startButton');

const gridSize = 20; // Size of each square cell
const canvasSize = 400; // Canvas is 400x400

// --- Game State Variables ---
let snake;
let foodX, foodY;
let dx, dy; // Direction (delta x, delta y)
let score;
let changingDirection; // To prevent rapid direction changes
let gameLoopInterval; // To control game speed
let gameStarted = false; // Flag to check if game is active

// --- Colors for drawing ---
const snakeColor = '#00ff00'; // Bright green
const snakeBorderColor = '#008000'; // Darker green
const foodColor = '#ff0000'; // Red
const foodBorderColor = '#800000'; // Darker red
const backgroundColor = '#000000'; // Black

// --- Initialization ---
function initializeGame() {
    snake = [
        { x: 10 * gridSize, y: 10 * gridSize },
        { x: 9 * gridSize, y: 10 * gridSize },
        { x: 8 * gridSize, y: 10 * gridSize }
    ];
    dx = gridSize; // Initial direction: right
    dy = 0;
    score = 0;
    scoreDisplay.textContent = score;
    changingDirection = false;

    if (gameLoopInterval) {
        clearInterval(gameLoopInterval);
    }
    generateFood();
    drawGame(); // Draw initial state
    startButton.textContent = "Restart Game";
}

// --- Drawing Functions ---
function clearCanvas() {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvasSize, canvasSize);
}

function drawSnakePart(snakePart) {
    ctx.fillStyle = snakeColor;
    ctx.strokeStyle = snakeBorderColor;
    ctx.fillRect(snakePart.x, snakePart.y, gridSize, gridSize);
    ctx.strokeRect(snakePart.x, snakePart.y, gridSize, gridSize);
}

function drawSnake() {
    snake.forEach(drawSnakePart);
}

function drawFood() {
    ctx.fillStyle = foodColor;
    ctx.strokeStyle = foodBorderColor;
    ctx.fillRect(foodX, foodY, gridSize, gridSize);
    ctx.strokeRect(foodX, foodY, gridSize, gridSize);
}

function drawGame() {
    clearCanvas();
    drawFood();
    drawSnake();
}

// --- Game Logic Functions ---
function moveSnake() {
    // Create the new snake's head
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Add the new head to the beginning of snake array
    snake.unshift(head);

    // Check if the snake ate the food
    const didEatFood = snake[0].x === foodX && snake[0].y === foodY;

    if (didEatFood) {
        score += 10;
        scoreDisplay.textContent = score;
        generateFood();
    } else {
        // Remove the tail if no food was eaten
        snake.pop();
    }
}

function generateFood() {
    // Function to generate a random coordinate for the food
    function randomFoodCoord(min, max) {
        return Math.round((Math.random() * (max - min) + min) / gridSize) * gridSize;
    }

    foodX = randomFoodCoord(0, canvasSize - gridSize);
    foodY = randomFoodCoord(0, canvasSize - gridSize);

    // Check if the new food location is on the snake
    snake.forEach(function (part) {
        const foodIsOnSnake = part.x === foodX && part.y === foodY;
        if (foodIsOnSnake) {
            generateFood(); // Recalculate if it lands on the snake
        }
    });
}

function checkCollision() {
    // Check for self-collision (head hits body)
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) {
            return true;
        }
    }
    
    // Check for wall collision
    const hitLeftWall = snake[0].x < 0;
    const hitRightWall = snake[0].x >= canvasSize;
    const hitTopWall = snake[0].y < 0;
    const hitBottomWall = snake[0].y >= canvasSize;

    return hitLeftWall || hitRightWall || hitTopWall || hitBottomWall;
}

function endGame() {
    gameStarted = false;
    clearInterval(gameLoopInterval);
    alert(`Game Over! Final Score: ${score}`);
    startButton.textContent = "Play Again";
}

function mainGameLoop() {
    if (checkCollision()) {
        endGame();
        return;
    }

    changingDirection = false; // Allow direction change for next frame
    moveSnake();
    drawGame();
}

// --- Event Listeners ---
document.addEventListener('keydown', changeDirection);
startButton.addEventListener('click', () => {
    if (!gameStarted) {
        initializeGame();
        gameStarted = true;
        gameLoopInterval = setInterval(mainGameLoop, 100); // Game speed
    } else {
        // If game is already running (e.g., for restart)
        endGame(); // End current game
        initializeGame(); // Start new game
        gameStarted = true;
        gameLoopInterval = setInterval(mainGameLoop, 100);
    }
});

function changeDirection(event) {
    const LEFT_KEY = 37;
    const UP_KEY = 38;
    const RIGHT_KEY = 39;
    const DOWN_KEY = 40;
    
    // Also accept W, A, S, D
    const W_KEY = 87;
    const A_KEY = 65;
    const S_KEY = 83;
    const D_KEY = 68;
    const R_KEY = 82; // For Restart

    if (changingDirection || !gameStarted) return; // Ignore input if direction is changing or game not started
    
    if (event.keyCode === R_KEY) {
        if (gameStarted) {
            endGame(); // End current game if running
        }
        initializeGame();
        gameStarted = true;
        gameLoopInterval = setInterval(mainGameLoop, 100);
        return;
    }

    const keyPressed = event.keyCode;
    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;

    if ((keyPressed === LEFT_KEY || keyPressed === A_KEY) && !goingRight) {
        dx = -gridSize;
        dy = 0;
        changingDirection = true;
    } else if ((keyPressed === UP_KEY || keyPressed === W_KEY) && !goingDown) {
        dx = 0;
        dy = -gridSize;
        changingDirection = true;
    } else if ((keyPressed === RIGHT_KEY || keyPressed === D_KEY) && !goingLeft) {
        dx = gridSize;
        dy = 0;
        changingDirection = true;
    } else if ((keyPressed === DOWN_KEY || keyPressed === S_KEY) && !goingUp) {
        dx = 0;
        dy = gridSize;
        changingDirection = true;
    }
}

// --- Initial setup when page loads ---
// Display the initial canvas and instructions without starting the game
clearCanvas();
// Optionally draw a 'ghost' snake or title on canvas before game starts
ctx.fillStyle = '#333';
ctx.font = "20px 'Press Start 2P'";
ctx.textAlign = 'center';
ctx.fillText('Press Start', canvasSize / 2, canvasSize / 2 - 20);
ctx.fillText('to Play!', canvasSize / 2, canvasSize / 2 + 20);