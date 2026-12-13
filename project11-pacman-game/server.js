const express = require('express');
const app = express();
const path = require('path');
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let leaderboard = [];

//提交分数接口
app.post('/api/submit', (req, res) => {
    const {name, score, time} = req.body;
    if (!name || typeof score !== 'number' || typeof time !== 'number'){
        return res.status(400).json({ok: false, msg: '参数错误'});
    }
    leaderboard.push({name, score, time, createAt:Date.now()});
    //优先分数高低排序，其次时间
    leaderboard.sort((a,b) => {
        if (a.score !== b.score) return b.score - a.score;
        return a.time - b.time;
        });
    leaderboard = leaderboard.slice(0,10);
    res.json({ok: true, list: leaderboard});
})
//获取排行榜接口
app.get('/api/rank',(req,res) => {
    res.json({list: leaderboard});
});

app.listen(PORT, () => {
    console.log(`服务运行: http://localhost:${PORT}`);
})