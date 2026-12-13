const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const nameInput = document.getElementById('playerName');
const rankListEl = document.getElementById('rankList');
const saveBtn = document.getElementById('saveBtn');
const restartBtn = document.getElementById('restartBtn');

const map = [
  [1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,1,0,0,0,0,1],
  [1,0,1,1,0,1,0,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,0,1,1,1,0,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,0,1,1,0,1],
  [1,0,0,0,0,1,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1],
];
const initMap = map.map(row => row.slice());
const blockSize = 40;
let pac = {x:1, y:1, dir:'right'};
let score = 0;
let startTime = Date.now();
let finalTime = 0;
let gameRun = true;
let frameCount = 0;
let moveInterval = 10;
canvas.width = map[0].length*blockSize;
canvas.height = map.length*blockSize;

//键盘方位
document.addEventListener('keydown', e => {
    if (!gameRun) return;
    const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowRight: 'right', ArrowLeft: 'left'};
    if (d[e.key]) pac.dir = d[e.key];
})

//移动+吃豆子
function movePacman(){
    let nx = pac.x;
    let ny = pac.y;
    if (pac.dir === 'up') ny--;
    if (pac.dir === 'down') ny++;
    if (pac.dir === 'right') nx++;
    if (pac.dir === 'left') nx--;
    if (map[ny] && map[ny][nx] !== 1){
        pac.x = nx;
        pac.y = ny;
        if (map[ny][nx] === 0){
            map[ny][nx] = 2;
            score+=10;
            scoreEl.textContent = score;
            if (countBeans() === 0) endGame();
        }
    }
}

function endGame(){
                gameRun = false;
                finalTime = Math.floor((Date.now()-startTime)/1000);
                timerEl.textContent = finalTime;
                scoreEl.textContent = score;
                overTime.textContent = finalTime;
                overScore.textContent = score;
                overlay.hidden = false;
}

function draw(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < map.length; y++){
        for (let x = 0; x < map[y].length; x++){
            const b = map[y][x];
            if (b === 1){
                ctx.fillStyle = '#2040ff';
                ctx.fillRect(x*blockSize, y*blockSize, blockSize, blockSize);
            }else if (b === 0){
                ctx.fillStyle = '#00ff00';
                ctx.beginPath();
                ctx.arc(x*blockSize+blockSize/2, y*blockSize+blockSize/2, 4, 0, 2*Math.PI);
                ctx.fill();
            }
        }
    }
    drawPacman();
}

const DIR_ANGLE = { right: 0, down: Math.PI/2, left: Math.PI, up: -Math.PI/2 };

function drawPacman(){
    const cx = pac.x*blockSize + blockSize/2;
    const cy = pac.y*blockSize + blockSize/2;
    const r  = blockSize*0.4;

    // 嘴巴半角：0.06π 为常闭基线，叠加 0~0.30π 的正弦开合
    // 用 performance.now() 而非 frameCount，帧率波动不影响开合速度
    const half = Math.PI * (0.06 + 0.30 * Math.abs(Math.sin(performance.now()/110)));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(DIR_ANGLE[pac.dir] ?? 0);       // 缺口始终留在本地 +x，旋转后即朝向该方向

    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.moveTo(0, 0);                          // 圆心，构成扇形
    ctx.arc(0, 0, r, half, Math.PI*2 - half);  // 从下半唇画到上半唇，中间那段就是嘴
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}


function loop(){
    if (gameRun) {
    frameCount++;
    if (frameCount % moveInterval === 0) movePacman();
    const sec = Math.floor((Date.now() - startTime)/1000);
    timerEl.textContent = sec;
    }
    draw();
    requestAnimationFrame(loop); 
}
//统计豆子数
function countBeans(){
    let n = 0;
    map.forEach(row => row.forEach(v => {if (v === 0) n++;}))
    return n;
}

function resetGame(){
    for (let y = 0; y < map.length; y++){
        for (let x = 0; x < map[y].length; x++){
            map[y][x] = initMap[y][x];
        }
    }
    pac = {x: 1, y: 1, dir: 'right'}
    score = 0;
    scoreEl.textContent = score;
    gameRun = true;
    startTime = Date.now();
    timerEl.textContent = 0;
    frameCount = 0;
    finalTime = 0;
    overlay.hidden = true;
}

//拉取排行榜
async function loadRank(){
    const res = await fetch('/api/rank');
    const data = await res.json();
    renderRank(data.list);
}
function renderRank(list){
    rankListEl.innerHTML = '';
    list.forEach((item , idx) => {
        const li = document.createElement('li');
        li.textContent = `${idx+1}. ${item.name} | 分数:${item.score} 用时:${item.time}s`;
        rankListEl.appendChild(li);
    })
}
saveBtn.onclick = async () => {
    const name = nameInput.value.trim();
    const submitTime = finalTime || Math.floor((Date.now() - startTime)/1000);
    if (!name) return alert("请输入名字");
    const res = await fetch('/api/submit', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name,score,time: submitTime}),
    });
    const data = await res.json();
    renderRank(data.list);
    alert("提交成功!");
}
restartBtn.onclick = () => {
    resetGame();
}

loadRank();
loop();