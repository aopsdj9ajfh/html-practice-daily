const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDom = document.getElementById('score');
const submitBox = document.getElementById('submitBox');
const playerName = document.getElementById('playerName');
const submitBtn = document.getElementById('submitBtn');
const rankListDom = document.getElementById('rankListDom');
const refreshRank = document.getElementById('refreshRank');

canvas.width = window.innerWidth - 100;
canvas.height = window.innerHeight - 100;
//小鸟
const bird = {
    x: 100,
    y: canvas.height / 2,
    w: 40,
    h: 30,
    vy: 0,
    gravity: 0.5,
    jumpPower: -9,
}
//管道
const pipes = [];
const pipeWidth = 60;
const pipeGap = 200;
const pipeSpeed = 5;
let score = 0;
let gameOver = false;
let isGameStarted = false;
//生成管道
function generatePipe() {
    const pipeHeight = Math.random() * (canvas.height - pipeGap - 100) + 50;
    pipes.push({
        x: canvas.width,
        y: pipeHeight,
        passed: false
    });
}
//跳跃
function jump() {
    if (gameOver) return;
    bird.vy = bird.jumpPower;
    if (!isGameStarted) {
        isGameStarted = true;
    }
}
//监听输入
canvas.addEventListener('click', jump);
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        jump();
    }
});
//重置游戏
function resetGame() {
    bird.y = canvas.height / 2;
    bird.vy = 0;
    pipes.length = 0;
    score = 0;
    gameOver = false;
    isGameStarted = false;
    scoreDom.textContent = score;
    submitBox.classList.add('hide');
    document.querySelector('.rank-panel').classList.add('hide');
}
//检测碰撞
function checkCollision() {
    if (bird.y + bird.h >= canvas.height || bird.y <= 0) return true;
    for (const pipe of pipes) {
        if (bird.x + bird.w > pipe.x && bird.x < pipe.x + pipeWidth) {
            if (bird.y < pipe.y || bird.y + bird.h > pipe.y + pipeGap) {
                return true;
            }
        }
    }
    return false;
}
//请求获取排行榜
async function fetchRankList() {
    const res = await fetch('/api/rank');
    const list = await res.json();
    rankListDom.innerHTML = '';
    list.forEach((item, index) => {
        const li = document.createElement('li');
        li.textContent = `${index + 1}. ${item.name} - ${item.score}`;
        rankListDom.appendChild(li);
    });
}
//提交分数
async function submitScore() {
    const name = playerName.value.trim();
    if (!name) {
        alert('请输入名称');
        return;
    }
    try {
    const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, score })
    });

    if (response.ok) {
        submitBox.classList.add('hide');
        playerName.value = '';
        await fetchRankList();
        console.log('分数提交成功');
        resetGame();
        }
    }catch (error) {
        console.error('提交分数失败:', error);
    }
}
//游戏主循环
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (isGameStarted && !gameOver) {
        bird.vy += bird.gravity;
        bird.y += bird.vy;

        for (let i = pipes.length - 1; i >= 0; i--) {
            const pipe = pipes[i];
            pipe.x -= pipeSpeed;

            //计分
            if (!pipe.passed && pipe.x + pipeWidth < bird.x) {
                score+=10;
                scoreDom.textContent = `分数: ${score}`;
                pipe.passed = true;
            }
            //检测碰撞
            if (checkCollision()) {
                gameOver = true;
                document.querySelector('.rank-panel').classList.remove('hide');
                submitBox.classList.remove('hide');
            }
            //移除离开屏幕的管道
            if (pipe.x + pipeWidth < 0) {
                pipes.splice(i, 1);
            }
        }
        if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 280) {
            generatePipe();
        }
    }
    //绘制小鸟
    //身体
    ctx.fillStyle = '#ff0000';
    ctx.beginPath();
    ctx.arc(bird.x + bird.w / 2, bird.y + bird.h / 2, bird.w / 2, 0, Math.PI * 2);
    ctx.fill();
    //眼睛
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(bird.x + bird.w * 0.7, bird.y + bird.h * 0.3, bird.w * 0.1, 0, Math.PI * 2);
    ctx.fill();
    //绘制管道
    ctx.fillStyle = "#00ff00";
    for (const pipe of pipes) {
        ctx.fillRect(pipe.x, 0, pipeWidth, pipe.y);
        ctx.fillRect(pipe.x, pipe.y + pipeGap, pipeWidth, canvas.height - pipe.y - pipeGap);
        ctx.strokeStyle = "#27ae60";
        ctx.lineWidth = 2;
        ctx.strokeRect(pipe.x, 0, pipeWidth, pipe.y);
        ctx.strokeRect(pipe.x, pipe.y + pipeGap, pipeWidth, canvas.height - pipe.y - pipeGap);
    }
    if (gameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = '20px Arial';
        ctx.fillText(`最终分数: ${score}`, canvas.width / 2, canvas.height / 2 + 100);
    }
    requestAnimationFrame(gameLoop);
}

//初始化
fetchRankList();
gameLoop();
submitBtn.addEventListener('click', submitScore);
refreshRank.addEventListener('click', fetchRankList);