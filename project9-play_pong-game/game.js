const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
//球
let x = canvas.width / 2;
let y = canvas.height - 30;
let dx = 2;
let dy = -2;
const ballRadius = 10;
//球拍
let paddleHeight = 10;
let paddleWidth = 70;
let paddleX = (canvas.width - paddleWidth)/2;
let pressLeft = false;
let pressRight = false;
//砖块
let brickRowCount = 3;
let brickColumnCount = 5;
let brickWidth = 75;
let brickHeight = 20;
let brickOffsetTop = 30;
let brickOffsetLeft = 30;
let brickPadding = 10;
let brick = [];
for (let c = 0; c < brickColumnCount; c++){
    brick[c] = [];
    for (let r = 0; r < brickRowCount; r++){
        brick[c][r] = {x: 0, y: 0, status: 1};
    }
}
let score = 0;
let lives = 3;

document.addEventListener('keydown',keyDownHandler);
document.addEventListener('keyup',keyUpHandler);

function keyDownHandler(e){
    if (e.key === 'ArrowLeft') pressLeft = true;
    if (e.key === 'ArrowRight') pressRight = true;
}
function keyUpHandler(e){
    if (e.key === 'ArrowLeft') pressLeft = false;
    if (e.key === 'ArrowRight') pressRight = false;
}

function collisionDetection(){
    for (let c = 0; c < brickColumnCount; c++){
        for (let r = 0; r < brickRowCount; r++){
            const b = brick[c][r];
            if (b.status === 1){
                if (x > b.x && x < b.x + brickWidth && y > b.y && y < b.y + brickHeight){
                    dy = -dy;
                    b.status = 0;
                    score+=10;
                    if (score === brickColumnCount*brickRowCount*10){
                        alert("恭喜通关！");
                        document.location.reload();
                    }
                }
            }
        }
    }
}

function drawBall(){
    ctx.beginPath();
    ctx.arc(x, y, ballRadius, 0, Math.PI*2);
    ctx.fillStyle = "#15c948";
    ctx.fill();
    ctx.closePath();
}
function drawPadding(){
    ctx.beginPath();
    ctx.rect(paddleX,canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "#886600";
    ctx.fill();
    ctx.closePath();
}
function drawBricks(){
    for (let c = 0; c < brickColumnCount; c++){
        for (let r = 0; r < brickRowCount; r++){
            const b = brick[c][r];
            if (b.status === 1){
                const brickX = c*(brickWidth+brickPadding)+brickOffsetLeft;
                const brickY = r*(brickHeight+brickPadding)+brickOffsetTop;
                b.x = brickX;
                b.y = brickY;
                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);
                ctx.fillStyle = "#f26107";
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}
function drawScore(){
    ctx.font = "16px Arial";
    ctx.fillStyle = "#af2bca";
    ctx.fillText(`分数: ${score}`, 8, 20);
}
function drawLives(){
    ctx.font = "16px Arial";
    ctx.fillStyle = "#ff0000";
    ctx.fillText(`生命值: ${lives}`, canvas.width - 65, 20);
}

function renderAll(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawBall();
    drawPadding();
    drawScore();
    drawLives();
}
function ballWallPaddleCheck(){
    if (x+dx > canvas.width - ballRadius || x+dx < ballRadius) dx = -dx;
    if (y+dy < ballRadius) dy = -dy;
    else if (y > canvas.height - ballRadius){
        if (x > paddleX && x < paddleX + paddleWidth) dy = -dy;
        else {
            lives--;
            if (lives) resetBallAndPaddle();
            else {
                alert(`游戏结束, 最终得分: ${score}`);
                document.location.reload();
            }
        }
    }
}

function resetBallAndPaddle(){
    x = canvas.width / 2;
    y = canvas.height - 30;
    dx = 2;
    dy = -2;
    paddleX = (canvas.width - paddleWidth)/2;
}
function movePaddle(){
    if (pressRight && paddleX < canvas.width - paddleWidth) paddleX+=7;
    if (pressLeft  && paddleX > 0) paddleX-=7;
}
function draw(){
    renderAll();
    collisionDetection();
    ballWallPaddleCheck();
    movePaddle();

    x += dx;
    y += dy;
    requestAnimationFrame(draw);
}
draw();