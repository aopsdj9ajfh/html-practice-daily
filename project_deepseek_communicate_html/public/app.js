const chatBox = document.getElementById('chatBox');
const inputBox = document.getElementById('inputBox');
const sendBtn = document.querySelector('#inputArea button');
const messages = [];

// 回车发送（Shift+Enter 换行）
inputBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMsg();
    }
});

async function sendMsg() {
    const text = inputBox.value.trim();
    if (!text) return;

    // 显示用户消息
    addMsg('user', text);
    messages.push({ role: 'user', content: text });
    inputBox.value = '';

    // 防重复点击
    if (sendBtn) sendBtn.disabled = true;

    // 先放一个"思考中"气泡
    const thinking = addMsg('assistant', '思考中...');

    try {
        const res = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages })
        });

        const data = await res.json();

        if (!res.ok) {
            // HTTP 错误（401/402/404/500 等）→ 显示真实原因
            const errText = typeof data.error === 'string'
                ? data.error
                : JSON.stringify(data.error || data, null, 2);
            thinking.innerText = '❌ 请求失败：\n' + errText;
            return;
        }

        const reply = data.choices?.[0]?.message?.content;
        if (!reply) {
            thinking.innerText = '⚠️ 接口通了，但没拿到回复内容，返回数据：\n' + JSON.stringify(data, null, 2);
            return;
        }

        // 成功：把"思考中"替换成真实回复
        thinking.innerText = reply;
        messages.push({ role: 'assistant', content: reply });

    } catch (e) {
        // 网络层错误（服务没起 / 断网 / 跨域等）
        thinking.innerText = '❌ 网络错误：' + e.message + '\n（确认 node server.js 正在运行）';
    } finally {
        if (sendBtn) sendBtn.disabled = false;
        inputBox.focus();
    }
}

function addMsg(role, content) {
    const div = document.createElement('div');
    div.className = 'msg ' + role;
    div.innerText = content;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;  // 返回节点，方便后面把"思考中"替换成真实回复
}