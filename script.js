const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const startBtn = document.getElementById('start-btn');

let score = 0;
let balloons = [];
let gameRunning = false;
let animationId;
let spawnRate = 2000; // milliseconds
let lastSpawn = 0;

balloonImg.src = 'balloon.jpg';
balloon2Img.src = 'balloon2.jpg';

class Balloon {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 0 for normal, 1 for special
        this.speed = Math.random() * 2 + 1;
        this.size = 50;
        this.popped = false;
        this.popTime = 0;
        this.color = this.getRandomColor();
    }

    getRandomColor() {
        const colors = ['#FF69B4', '#FFD700', '#FF4500', '#00FF00', '#0000FF', '#FF00FF'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        if (!this.popped) {
            this.y += this.speed;
            if (this.y > canvas.height + this.size) {
                this.popped = true; // remove if off screen
                if (gameRunning) {
                    gameOver();
                }
            }
        } else {
            this.popTime++;
            if (this.popTime > 30) {
                // remove after animation
            }
        }
    }

    draw() {
        if (!this.popped) {
            // Draw balloon using canvas
            ctx.beginPath();
            ctx.arc(this.x, this.y - this.size/4, this.size/2, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Draw string
            ctx.beginPath();
            ctx.moveTo(this.x, this.y + this.size/4);
            ctx.lineTo(this.x, this.y + this.size/2);
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }

    isClicked(mouseX, mouseY) {
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        return Math.sqrt(dx*dx + dy*dy) < this.size/2;
    }
}

function spawnBalloon() {
    const x = Math.random() * (canvas.width - 50) + 25;
    const type = Math.random() < 0.7 ? 0 : 1; // 70% normal, 30% special
    balloons.push(new Balloon(x, -50, type));
}

function update() {
    balloons = balloons.filter(balloon => !balloon.popped || balloon.popTime < 30);
    balloons.forEach(balloon => balloon.update());

    const now = Date.now();
    if (now - lastSpawn > spawnRate) {
        spawnBalloon();
        lastSpawn = now;
        if (spawnRate > 500) spawnRate -= 10; // increase difficulty
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    balloons.forEach(balloon => balloon.draw());
}

function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(animationId);
    startBtn.style.display = 'block';
    startBtn.textContent = 'שחק שוב';
    alert(`משחק נגמר! הניקוד שלך: ${score}`);
}

canvas.addEventListener('click', (e) => {
    if (!gameRunning) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    balloons.forEach(balloon => {
        if (!balloon.popped && balloon.isClicked(mouseX, mouseY)) {
            balloon.popped = true;
            score += balloon.type === 0 ? 10 : 20; // normal 10, special 20
            scoreElement.textContent = `ניקוד: ${score}`;
        }
    });
});

startBtn.addEventListener('click', () => {
    if (!gameReady || gameRunning) return;
    gameRunning = true;
    score = 0;
    balloons = [];
    spawnRate = 2000;
    lastSpawn = Date.now();
    scoreElement.textContent = 'ניקוד: 0';
    startBtn.style.display = 'none';
    gameLoop();
});

let gameReady = true;

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    balloons.forEach(balloon => balloon.draw());
}
