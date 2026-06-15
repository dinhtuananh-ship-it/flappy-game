const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let width;
let height;

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    bird.x = width * 0.25;
}

window.addEventListener("resize", resizeCanvas);

const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("best-score");
const gameOverPanel = document.getElementById("game-over");
const finalScore = document.getElementById("final-score");
const restartBtn = document.getElementById("restartBtn");

let bestScore = localStorage.getItem("bestScore") || 0;
bestScoreElement.textContent = "Best: " + bestScore;

const bird = {
    x: 120,
    y: 300,
    radius: 20,
    velocity: 0,

    // Giữ cảm giác chơi cũ
    gravity: 0.1,
    jumpForce: -3
};

resizeCanvas();

let pipes = [];
let score = 0;
let gameRunning = true;
let pipeTimer = 0;
let lastTime = 0;

const PIPE_WIDTH = 80;
const GAP = 220;
const PIPE_SPEED = 4;

function resetGame() {

    bird.y = height / 2;
    bird.velocity = 0;

    pipes = [];

    score = 0;
    scoreElement.textContent = score;

    pipeTimer = 0;
    lastTime = 0;

    gameRunning = true;

    gameOverPanel.classList.add("hidden");

    requestAnimationFrame(gameLoop);
}

function flap() {

    if (!gameRunning) return;

    bird.velocity = bird.jumpForce;
}

document.addEventListener("keydown", e => {
    if (e.code === "Space") {
        flap();
    }
});

canvas.addEventListener("touchstart", flap);
canvas.addEventListener("mousedown", flap);

restartBtn.addEventListener("click", resetGame);

function createPipe() {

    const min = 120;
    const max = height - GAP - 120;

    const topHeight =
        Math.random() * (max - min) + min;

    pipes.push({
        x: width,
        topHeight,
        scored: false
    });
}

function updateBird(deltaTime) {

    const factor = deltaTime / 16.67;

    bird.velocity += bird.gravity * factor;
    bird.y += bird.velocity * factor;

    if (bird.y + bird.radius >= height) {
        endGame();
    }

    if (bird.y - bird.radius <= 0) {
        bird.y = bird.radius;
        bird.velocity = 0;
    }
}

function updatePipes(deltaTime) {

    const factor = deltaTime / 16.67;

    pipeTimer += factor;

    if (pipeTimer >= 100) {
        createPipe();
        pipeTimer = 0;
    }

    for (let i = pipes.length - 1; i >= 0; i--) {

        const pipe = pipes[i];

        pipe.x -= PIPE_SPEED * factor;

        if (
            !pipe.scored &&
            pipe.x + PIPE_WIDTH < bird.x
        ) {
            score++;
            scoreElement.textContent = score;
            pipe.scored = true;
        }

        const hitTop =
            bird.x + bird.radius > pipe.x &&
            bird.x - bird.radius < pipe.x + PIPE_WIDTH &&
            bird.y - bird.radius < pipe.topHeight;

        const hitBottom =
            bird.x + bird.radius > pipe.x &&
            bird.x - bird.radius < pipe.x + PIPE_WIDTH &&
            bird.y + bird.radius >
            pipe.topHeight + GAP;

        if (hitTop || hitBottom) {
            endGame();
        }

        if (pipe.x + PIPE_WIDTH < 0) {
            pipes.splice(i, 1);
        }
    }
}

function drawBird() {

    ctx.beginPath();

    ctx.arc(
        bird.x,
        bird.y,
        bird.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "yellow";
    ctx.fill();

    ctx.strokeStyle = "#000";
    ctx.stroke();
}

function drawPipes() {

    ctx.fillStyle = "green";

    pipes.forEach(pipe => {

        ctx.fillRect(
            pipe.x,
            0,
            PIPE_WIDTH,
            pipe.topHeight
        );

        ctx.fillRect(
            pipe.x,
            pipe.topHeight + GAP,
            PIPE_WIDTH,
            height
        );
    });
}

function drawGround() {

    ctx.fillStyle = "#8fd16a";

    ctx.fillRect(
        0,
        height - 40,
        width,
        40
    );
}

function draw() {

    ctx.clearRect(0, 0, width, height);

    drawBird();
    drawPipes();
    drawGround();
}

function endGame() {

    if (!gameRunning) return;

    gameRunning = false;

    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem(
            "bestScore",
            bestScore
        );
    }

    bestScoreElement.textContent =
        "Best: " + bestScore;

    finalScore.textContent =
        "Điểm của bạn: " + score;

    gameOverPanel.classList.remove("hidden");
}

function gameLoop(timestamp) {

    if (!gameRunning) return;

    if (!lastTime) {
        lastTime = timestamp;
    }

    const deltaTime = Math.min(
        timestamp - lastTime,
        32
    );

    lastTime = timestamp;

    updateBird(deltaTime);
    updatePipes(deltaTime);

    draw();

    requestAnimationFrame(gameLoop);
}

resetGame();