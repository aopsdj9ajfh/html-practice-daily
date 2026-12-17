const express = require('express');
const axios = require('axios');
const app = express();
const port = 3000;

const DEEPSEEK_KEY = '';
const API_URL = "https://api.deepseek.com/chat/completions";

console.log('KEY前6位:', DEEPSEEK_KEY.slice(0, 6), '长度:', DEEPSEEK_KEY.length);

app.use(express.static('public'));
app.use(express.json());

app.post('/chat', async (req,res) => {
  try {
    const { messages } = req.body;
    const resp = await axios.post(
      API_URL,
      {
        model: 'deepseek-chat',
        messages: messages,
        stream: false
      },
      {
        headers: {
          Authorization: `Bearer ${DEEPSEEK_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    res.json(resp.data);
  }catch(err){
    res.status(500).json({error: err.response?.data || err.message});
  }
});

app.listen(port, () => {
  console.log(`服务启动: http://localhost:${port}`);
});