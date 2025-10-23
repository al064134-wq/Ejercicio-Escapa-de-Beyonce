const player = document.getElementById('player');
const beyonce = document.getElementById('beyonce');
const gameArea = document.getElementById('game-area');
const configPanel = document.getElementById('config-panel');
const gameWrapper = document.getElementById('game-wrapper');
const startButton = document.getElementById('start-button');
const difficultySelect = document.getElementById('difficulty');
const playerColorInput = document.getElementById('player-color-input'); 
const playerColorVisual = document.getElementById('player-color-visual'); 
const timerDisplay = document.getElementById('timer-display');
const music = document.getElementById('background-music'); 

let playerPosition = { x: 100, y: 100 };
let beyoncePosition = { x: 300, y: 300 };
let playerSpeed;
let beyonceSpeed;
let gameLoopId;
let timerInterval;

const MAX_TIME = 180;
let timeLeft = MAX_TIME; 

const difficultySettings = {
    easy: { player: 30, beyonce: 1.0 },
    normal: { player: 40, beyonce: 1.5 },
    medium: { player: 50, beyonce: 2.5 },
    hard: { player: 60, beyonce: 4.0 }
};

let isGameOver = false;

function applySettings() {
    const difficulty = difficultySelect.value;
    const settings = difficultySettings[difficulty] || difficultySettings['normal'];
    playerSpeed = settings.player;
    beyonceSpeed = settings.beyonce;
    
    const selectedColor = playerColorInput.value;
    player.style.backgroundColor = selectedColor;
    playerColorVisual.style.backgroundColor = selectedColor;
}

function updateTimer() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    if (timeLeft <= 0) {
        stopGame(true);
        return;
    }
    timeLeft--;
}

function startGame() {
    isGameOver = false;
    applySettings();
    configPanel.style.display = 'none';
    gameWrapper.style.display = 'block'; 
    music.volume = 0.4;
    music.play().catch(() => {}); 
    playerPosition = { x: 50, y: 50 };
    beyoncePosition = { 
        x: gameArea.clientWidth - 100, 
        y: gameArea.clientHeight - 100 
    };
    updatePositions();
    timeLeft = MAX_TIME; 
    updateTimer(); 
    if (gameLoopId) cancelAnimationFrame(gameLoopId);
    gameLoopId = requestAnimationFrame(gameLoop);
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);
    startButton.disabled = false;
}

function stopGame(win) {
    if (isGameOver) return;
    isGameOver = true;
    cancelAnimationFrame(gameLoopId);
    clearInterval(timerInterval);
    music.pause(); 
    music.currentTime = 0;
    startButton.disabled = true;
    if (win) {
        alert('¡Felicidades! Lograste escapar de Beyoncé por 3 minutos.');
    } else {
        alert('¡Beyoncé te atrapó! Fin del juego.');
    }
    setTimeout(() => {
        configPanel.style.display = 'block';
        gameWrapper.style.display = 'none';
        startButton.disabled = false;
        playerPosition = { x: 100, y: 100 };
        beyoncePosition = { x: 300, y: 300 };
        updatePositions();
    }, 100);
}

playerColorVisual.addEventListener('click', () => {
    playerColorInput.click();
});

playerColorInput.addEventListener('input', applySettings); 

startButton.addEventListener('click', startGame);
difficultySelect.addEventListener('change', applySettings);


window.addEventListener('keydown', (event) => {
    if (configPanel.style.display !== 'none') return; 
    if (isGameOver) return;
    let newX = playerPosition.x;
    let newY = playerPosition.y;
    const speed = playerSpeed;
    switch (event.key) {
        case 'ArrowUp':
            newY -= speed;
            event.preventDefault(); 
            break;
        case 'ArrowDown':
            newY += speed;
            event.preventDefault();
            break;
        case 'ArrowLeft':
            newX -= speed;
            event.preventDefault();
            break;
        case 'ArrowRight':
            newX += speed;
            event.preventDefault();
            break;
    }
    playerPosition.x = Math.max(0, Math.min(gameArea.clientWidth - 50, newX));
    playerPosition.y = Math.max(0, Math.min(gameArea.clientHeight - 50, newY));
    updatePositions();
});

function moveBeyonce() {
    const targetX = playerPosition.x;
    const targetY = playerPosition.y;
    const dx = targetX - beyoncePosition.x;
    const dy = targetY - beyoncePosition.y;
    const angle = Math.atan2(dy, dx); 
    beyoncePosition.x += Math.cos(angle) * beyonceSpeed;
    beyoncePosition.y += Math.sin(angle) * beyonceSpeed;
    checkCollision();
}

function updatePositions() {
    player.style.transform = `translate(${playerPosition.x}px, ${playerPosition.y}px)`;
    beyonce.style.transform = `translate(${beyoncePosition.x}px, ${beyoncePosition.y}px)`;
}

function checkCollision() {
    const dx = Math.abs(playerPosition.x - beyoncePosition.x);
    const dy = Math.abs(playerPosition.y - beyoncePosition.y);
    if (dx < 50 && dy < 50) {
        stopGame(false);
    }
}

function gameLoop() {
    moveBeyonce();
    gameLoopId = requestAnimationFrame(gameLoop);
}

window.onload = () => {
    startButton.disabled = false; 
    applySettings();
    updatePositions();
};