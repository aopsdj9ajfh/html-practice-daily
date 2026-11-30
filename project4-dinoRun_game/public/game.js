const dino = document.getElementById('dino');
const cactus = document.getElementById('cactus');
const scoreDom = document.getElementById('score');

let isJump = false;
let gameOver = false;
let score = 0;
let speed = 6;
let mapWidth = 600;
let cactusTimer;

//跳跃函数
function jump() {
    if (isJump || gameOver) return;
    isJump = true;
    dino.classList.add('jump');
    setTimeout(() => {
        dino.classList.remove('jump');
        isJump = false;
    }, 300);
}

//仙人掌移动
function moveCactus() {
    let cactusLeft = mapWidth;
    cactusTimer = setInterval(() => {
        if (gameOver) {
            clearInterval(cactusTimer);
            return;
        }
        cactusLeft -= speed;
        cactus.style.left = `${cactusLeft}px`;

        //碰撞检测
        let dinoBotton = parseInt(getComputedStyle(dino).bottom);
        let dinoLeft = parseInt(getComputedStyle(dino).left);
        let dinoWidth = 22;
        let dinoRight = dinoLeft + dinoWidth;

        let cacWidth = 24;
        let cacTop = 45;
        let cacLeft = cactusLeft;
        let cacRight = cacLeft + cacWidth;

        if (dinoRight > cacLeft && dinoLeft < cacRight && dinoBotton < cacTop) {
            gameOver = true;
            alert(`游戏结束！最终得分: ${score}`);
        }
        if (cacLeft < -cacWidth-6) {
            cactus.style.left = `${mapWidth}px`;
            cactusLeft = mapWidth;
            score += 10;
            scoreDom.innerText = score;
            if (score % 40 === 0) speed += 0.8;
        }
    }, 20);
}

//跳跃键盘监听
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
    }
    if (e.code === 'KeyR') restartGame();
})

function restartGame() {
    isJump = false;
    gameOver = false;
    score = 0;
    speed = 6;
    scoreDom.textContent = score;
    cactus.style.left = `${mapWidth}px`;
    moveCactus();
}

//启动
moveCactus();