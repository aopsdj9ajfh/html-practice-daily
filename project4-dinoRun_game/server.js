const express = require('express');
const app = express();
const PORT = 3004;
const path = require('path');

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req,res) =>{
    res.sendFile(__dirname + '/index.html');
})

app.listen(PORT, () => {
    console.log(`恐龙酷跑服务活动启动: http://localhost:${PORT}`);
})