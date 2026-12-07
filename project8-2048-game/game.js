const SIZE = 4;
let board = [];
let score = 0;

const scoreEl = document.getElementById('score');
const boardEl = document.getElementById('board');
const restartBtn = document.getElementById("restart");

function init(){
    score = 0;
    board = Array.from({length: SIZE},() => Array(SIZE).fill(0));
    addRandom();
    addRandom();
    render()
}

function addRandom(){
    let empty = [];
    for (let r = 0; r < SIZE; r++){
        for (let c = 0; c < SIZE; c++){
            if (board[r][c] === 0) empty.push({r,c});
        }
    }
    if (empty.length === 0) return;
    const pick = empty[Math.floor(Math.random() * empty.length)];
    board[pick.r][pick.c] = Math.random() < 0.9? 2: 4;
}

function slideRowLeft(row){
    let arr = row.filter(v => v !== 0);
    for (let i = 0; i < arr.length - 1; i++){
        if (arr[i] === arr[i+1]){
            arr[i] *= 2;
            score += arr[i];
            arr.splice(i+1,1);
        }
    }
    while (arr.length < SIZE) arr.push(0);
    return arr;
}

function moveLeft(){
    for (let r = 0; r < SIZE; r++) board[r] = slideRowLeft(board[r]);
}

function moveRight(){
    for (let r = 0; r < SIZE; r++) board[r] = slideRowLeft(board[r].reverse()).reverse();
}

function moveUp(){
    for (let c = 0; c < SIZE; c++){
        let col = [];
        for (let r = 0; r < SIZE; r++) col.push(board[r][c]);
        col = slideRowLeft(col);
        for (let r = 0; r < SIZE; r++) board[r][c] = col[r];
    }
}

function moveDown(){
    for (let c = 0; c < SIZE; c++){
        let col = [];
        for (let r = 0; r < SIZE; r++) col.push(board[r][c]);
        col = slideRowLeft(col.reverse()).reverse();
        for (let r = 0; r < SIZE; r++) board[r][c] = col[r];
    }
}

function boardEqual(a,b){
    for (let r = 0; r < SIZE; r++)
        for (let c = 0; c < SIZE; c++)
            if (a[r][c] !== b[r][c]) return false;
    return true;
}

function move(dir){
    const old = board.map(row => [...row]);
    switch(dir){
        case 'left': moveLeft(); break;
        case 'right': moveRight(); break;
        case 'up': moveUp(); break;
        case 'down': moveDown(); break;
    }
    if (!boardEqual(old, board)){
        addRandom();
        render();
    }
    checkGameOver();
}

function canMove(){
    for (let r = 0; r < SIZE; r++){
        for (let c = 0; c < SIZE; c++){
            const v = board[r][c];
            if (v === 0) return true;
            if (c+1<SIZE && board[r][c+1] === v || r+1 < SIZE && board[r+1][c] === v) return true;
        }
    }
    return false;
}

function checkGameOver(){
    if (!canMove()) alert("游戏结束");
}

function render(){
    scoreEl.textContent = score;
    boardEl.innerHTML = '';
    for (let r = 0; r < SIZE; r++){
        for (let c = 0; c < SIZE; c++){
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.textContent = board[r][c] || '';
            boardEl.appendChild(cell);
        }
    }
}

document.addEventListener('keydown', e => {
    const map = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
    };
    if (map[e.key]) move(map[e.key]);
});
restartBtn.onclick = init;

init();