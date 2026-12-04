// ==================== 日期与节日节气逻辑 ====================
function updateDateTime(){
    const now = new Date();
    //公历日期
    const year = now.getFullYear();
    const month = String(now.getMonth()+1).padStart(2,'0');
    const day = String(now.getDate()).padStart(2,'0');
    const weekdays = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
    const weekday = weekdays[now.getDay()];

    document.getElementById('year-month').textContent = `${year}年${month}月`;
    document.getElementById(`day`).textContent = day;
    document.getElementById('weekday').textContent = weekday;
    //节日节气匹配
    const festival = getFestival(month, day);
    const solarTerm = getSolarTerm(now);

    document.getElementById('festival').textContent = festival || '平日';
    document.getElementById('solarTerm').textContent = solarTerm || '';
}

function getFestival(month, day){
    const festivals = {
        '01-01': '元旦',
        '02-14': '情人节',
        '03-08': '妇女节',
        '03-12': '植树节',
        '05-01': '劳动节',
        '05-04': '青年节',
        '06-01': '儿童节',
        '07-01': '建党节',
        '08-01': '建军节',
        '09-10': '教师节',
        '10-01': '国庆节',
        '12-25': '圣诞节'
    };
    return festivals[`${month}-${day}`] || '';
}

function getSolarTerm(date){
    const solarTerms = [
        { name: '小寒', month: 1, day: 6 },
        { name: '大寒', month: 1, day: 20 },
        { name: '立春', month: 2, day: 4 },
        { name: '雨水', month: 2, day: 19 },
        { name: '惊蛰', month: 3, day: 6 },
        { name: '春分', month: 3, day: 21 },
        { name: '清明', month: 4, day: 5 },
        { name: '谷雨', month: 4, day: 20 },
        { name: '立夏', month: 5, day: 6 },
        { name: '小满', month: 5, day: 21 },
        { name: '芒种', month: 6, day: 6 },
        { name: '夏至', month: 6, day: 22 },
        { name: '小暑', month: 7, day: 7 },
        { name: '大暑', month: 7, day: 23 },
        { name: '立秋', month: 8, day: 8 },
        { name: '处暑', month: 8, day: 23 },
        { name: '白露', month: 9, day: 8 },
        { name: '秋分', month: 9, day: 23 },
        { name: '寒露', month: 10, day: 8 },
        { name: '霜降', month: 10, day: 24 },
        { name: '立冬', month: 11, day: 8 },
        { name: '小雪', month: 11, day: 22 },
        { name: '大雪', month: 12, day: 7 },
        { name: '冬至', month: 12, day: 22 }
    ];
    const month = date.getMonth()+1;
    const day = date.getDate();
    const term = solarTerms.find(t => t.month === month && t.day === day);
    return term? `今日${term.name}` : '';
}

// ==================== 天气数据逻辑 ====================
// 模拟天气数据（接入API后可删除）
const mockWeather = {
    temp: 22,
    feelsLike: 20,
    weather: '多云',
    humidity: 65,
    wind: 3,
    icon: '⛅',
};

//渲染天气数据
function renderWeather(data){
    document.getElementById('temp').textContent = data.temp;
    document.getElementById('feelsLike').textContent = data.feelsLike;
    document.getElementById('weatherDesc').textContent = data.weather;
    document.getElementById('humidity').textContent = data.humidity+'%';
    document.getElementById('wind').textContent = data.wind+'级';
    document.getElementById('weatherIcon').textContent = data.icon;
}

async function fetchWeather(city = 'guilin'){
    const API_KEY = '你的和风天气开发者KEY';
    const url = `https://devapi.qweather.com/v7/weather/now?location=${city}&key=${API_KEY}`;

    try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.code === '200'){
            const now = data.now;
            renderWeather({
                temp: now.temp,
                feelsLike: now.feelsLike,
                weather: now.text,
                humidity: now.humidity,
                wind: now.windScale,
                icon: mapWeatherIcon(now.icon),
            })
        }
    }catch(err){
        console.warn('天气获取失败，使用模拟数据', err);
        renderWeather(mockWeather);
    }
}

function mapWeatherIcon(code){
    const iconMap = {
        '100': '☀️', '101': '⛅', '102': '⛅', '103': '⛅', '104': '☁️',
        '300': '🌦️', '301': '🌧️', '302': '🌧️', '400': '🌨️', '401': '❄️',
        '500': '🌫️', '501': '🌫️'
    };
    return iconMap[code] || '🌡️';
}

// ==================== 初始化 ====================
function init(){
    updateDateTime();
    setInterval(updateDateTime, 60000);

    // 默认使用模拟数据；接入API后替换为 fetchWeather()
    renderWeather(mockWeather);
}

init();