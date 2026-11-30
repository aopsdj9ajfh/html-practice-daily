const canvas = document.getElementById('chess');
const ctx = canvas.getContext('2d');
const tipDom = document.getElementById('tip');
const resetBtn = document.getElementById('resetBtn');

const size = 15;
const grid = 32;
const padding = 16;

canvas.width = padding * 2 + grid * (size - 1);
canvas.height = padding * 2 + grid * (size - 1);

let board = [];
let currentPlayer = 1;
let gameOver = false;

function initBoard() {
    board = [];
    for (let i = 0; i < size; i++) {
        board[i] = [];
        for (let j = 0; j < size; j++) {
            board[i][j] = 0;
        }
    }
    currentPlayer = 1;
    gameOver = false;
    tipDom.innerText = "黑棋先行";
    drawBoard();
}

//绘制棋盘线
function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 1;
    //横线竖线
    for (let i = 0; i < size; i++) {
        ctx.beginPath();
        ctx.moveTo(padding, padding + i * grid);
        ctx.lineTo(padding + (size - 1) * grid, padding + i * grid);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(padding + i * grid, padding);
        ctx.lineTo(padding + i * grid, padding + (size - 1) * grid);
        ctx.stroke();
    }
    drawPieces();
}

function drawPieces() {
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            const val = board[i][j];
            if (val === 0) continue;
            const x = padding + j * grid;
            const y = padding + i * grid;
            ctx.beginPath();
            ctx.arc(x, y, grid/2-2, 0, Math.PI*2);
            if (val === 1) {
                ctx.fillStyle = "#000";
            }else {
                ctx.fillStyle = "#fff";
            }
            ctx.fill();
            if (val === 2) {
                ctx.strokeStyle = "#333";
                ctx.stroke();
            }
        }
    }
}

//落子
canvas.onclick = function(e) {
    const rect = canvas.getBoundingClientRect();
    const clinkX = e.clientX - rect.left;
    const clinkY = e.clientY - rect.top;

    //换算成棋盘行列
    const col = Math.round((clinkX - padding)/grid);
    const row = Math.round((clinkY - padding)/grid);
    if (col < 0 || col >= size || row < 0 || row >= size) return;
    if (board[row][col] != 0) return;
    board[row][col] = currentPlayer;
    drawBoard();

    if (checkWin(row,col,currentPlayer)) {
        gameOver = true;
        tipDom.innerText = currentPlayer===1 ? "黑棋胜利!" : "白棋胜利!" ;
        return;
    }
    currentPlayer = currentPlayer === 1? 2 : 1;
    tipDom.innerText = currentPlayer === 1? "轮到黑棋" : "轮到白棋" ;
}

function checkWin(r, c, player) {
    const dirs = [
        [0, 1], //水平
        [1, 0], //竖直
        [1, 1], //右上
        [1,-1], //左下
    ]
    for (let [dr,dc] of dirs) {
        let count = 1;
        for (let i = 1; i <= 4; i++) {
            let nr = r + dr * i;
            let nc = c + dc * i;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === player) {
                count++;
            }else break;
        }
        for (let i = 1; i <= 4; i++) {
            let nr = r - dr * i;
            let nc = c - dc * i;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc] === player) {
                count++;
            }else break;
        }
        if (count >= 5) return true;
    }
    return false;
}

resetBtn.onclick = initBoard;
initBoard();