const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const scoreFile = path.join(__dirname, 'score.json')

//初始化分数文件
if (!fs.existsSync(scoreFile)){
    fs.writeFileSync(scoreFile, JSON.stringify({ highScore: 0}));
}

app.use(express.static('public'));
app.use(express.json());

//获取最高分
app.get('/api/highscore',(req,res) =>{
    try{
    const data = JSON.parse(fs.readFileSync(scoreFile, 'utf-8'));
    res.json(data);
    } catch (err){
        res.status(500).json({highScore: 0, error:'读取分数失败'});
    }
});

//更新最高分
app.post('/api/highscore', (req, res) => {
    try {
        const { score } = req.body;
        const data = JSON.parse(fs.readFileSync(scoreFile, 'utf-8'));
        if (score > data.highScore){
            data.highScore = score;
            fs.writeFileSync(scoreFile, JSON.stringify(data));
        }
        res.json(data);
    }catch (err){
        res.status(500).json({highScore: 0,error:'更新分数失败'});
    }
})

app.listen(PORT, () => {
    console.log(`服务运行: http://localhost:${PORT}`);
})