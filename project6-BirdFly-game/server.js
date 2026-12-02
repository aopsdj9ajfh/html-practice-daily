const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

//排行榜数据
let rankList = [];
//获取排行榜
app.get('/api/rank', (req, res) => {
    //降序取前10名
    const top10 = [...rankList].sort((a, b) => b.score - a.score).slice(0, 10);
    res.json(top10);
});

//提交分数
app.post('/api/submit', (req, res) => {
    const { name, score } = req.body;
    if (!name || typeof score !== 'number') {
        return res.status(400).json({ success: false, message: '无效的提交数据' });
    }
    rankList.push({
        name: name.slice(0, 20), //限制名称长度
        score: Number(score),
        time: new Date().toISOString(),
        });
    res.json({ success: true , message: '分数提交成功' });
});

app.listen(port, () => {
    console.log(`服务器已启动，访问地址: http://localhost:${port}`);
});