const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const startBtn = document.getElementById("startBtn");

const BLOCK_SIZE = 30;
const COLS = 10;
const ROWS = 20;

//方块形状
const SHAPES = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,0],[1,1,1]],
    [[1,0,0],[1,1,1]],
    [[0,0,1],[1,1,1]],
    [[1,1,0],[0,1,1]],
    [[0,1,1],[1,1,0]]
];
const COLORS = ['#00ffff','#ffff00','#800080','#0000ff','#ffa500','#00ff00','#ff0000'];

let board = [];
let piece = null;
let pieceX = 0;
let pieceY = 0;
let score = 0;
let highscore = 0;
let dropTimer = null;
let running = false;

async function loadHighScore(){
    const res = await fetch('/api/highscore');
    const data = await res.json();
    highscore = data.highScore;
    highScoreEl.textContent = highscore;
}
async function saveHighScore(){
    try{
        const res = await fetch('/api/highscore',{
            method: 'POST',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({score})
    });
    if (!res.ok) throw new Error("保存失败");
    await loadHighScore();
    }catch (err){
        console.error("保存最高分出错",err);
    }
}

function newBoard(){
    board = Array.from({length:ROWS}, () => Array(COLS).fill(0));
}

function randomPiece(){
    const idx = Math.floor(Math.random() * SHAPES.length);
    return {shape: SHAPES[idx], color: COLORS[idx]};
}

function spawnPiece(){
    piece = randomPiece();
    pieceX = Math.floor(COLS / 2) - Math.floor(piece.shape[0].length / 2);
    pieceY = 0;
    if (checkCollision()){
        gameOver();
    }
}

function checkCollision(offX=0, offY=0, shape=piece.shape){
    for (let r = 0; r < shape.length; r++){
        for (let c = 0; c < shape[r].length; c++){
            if (shape[r][c]){
                let nx = pieceX + c + offX;
                let ny = pieceY + r + offY;
                if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
                if (ny >= 0 && board[ny][nx]) return true;
            }
        }
    }
    return false;
}

function rotate(shape){
    const rows = shape.length;
    const cols = shape[0].length;
    const rotated = Array.from({length: cols}, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++){
        for (let c = 0; c < cols; c++){
            rotated[c][rows-1-r] = shape[r][c];
        }
    }
    return rotated;
}

function lockPiece(){
    for (let r = 0; r < piece.shape.length; r++){
        for (let c = 0; c < piece.shape[r].length; c++){
            if (piece.shape[r][c])
            board[pieceY + r][pieceX + c] = piece.color;
        }
    }
    clearLines();
    spawnPiece();
}

function clearLines(){
    let lines = 0;
    for (let y = ROWS - 1; y >= 0; y--){
        if (board[y].every(v => v != 0)){
            board.splice(y, 1);
            board.unshift(Array(COLS).fill(0));
            lines++;
            y++;
        }
    }
    if (lines > 0){
        score += lines*100;
        scoreEl.textContent = score;
        if (score > highscore) saveHighScore();
    }
}

function drop(){
    if (!checkCollision(0,1)){
        pieceY += 1;
    }else{
        lockPiece();
    }
}

function draw(){
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    //绘制棋盘
    for (let r = 0; r < ROWS; r++){
        for (let c = 0; c < COLS; c++){
            const color = board[r][c];
            if (color){
                ctx.fillStyle = color;
                ctx.fillRect(c * BLOCK_SIZE, r * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
            }
        }
    }
    //绘制当前方块
    if (piece){
        ctx.fillStyle = piece.color;
        for (let r = 0; r < piece.shape.length; r++){
            for (let c = 0; c < piece.shape[r].length; c++){
                if (piece.shape[r][c]){
                    ctx.fillRect((pieceX + c)*BLOCK_SIZE, (pieceY + r)*BLOCK_SIZE, BLOCK_SIZE-1, BLOCK_SIZE-1);
                }
            }
        }
    }
}

function loopGame(){
    draw();
    requestAnimationFrame(loopGame);
}

function startGame(){
    newBoard();
    score = 0;
    scoreEl.textContent = score;
    running = true;
    spawnPiece();
    if(dropTimer) clearInterval(dropTimer);
    dropTimer = setInterval(drop, 800);
}

function gameOver(){
    running = false;
    clearInterval(dropTimer);
    alert("游戏结束!");
}

//键盘监听
document.addEventListener('keydown', e => {
    if (!running) return;
    if (e.key == 'ArrowLeft' && !checkCollision(-1,0)) pieceX--;
    if (e.key == 'ArrowRight' && !checkCollision(1,0)) pieceX++;
    if (e.key == 'ArrowDown') drop();
    if (e.key == 'ArrowUp'){
        const next = rotate(piece.shape);
        if (!checkCollision(0, 0, next)) piece.shape = next;
    }
});

startBtn.onclick = startGame;
loadHighScore();
newBoard(); 
loopGame();