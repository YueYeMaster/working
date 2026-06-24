const texts = {
    easy: [
        "donking",
        "相比于niko11年,我一年就,你们懂吧",
        "kskbl?zdjd",
        "黑帽衫束脚裤,我叫嘉豪你记住.",
        "这波操作,就很你们懂吧.",
        "实力不重要,气场要到位.",
        "教室后排黑衣口罩,电音一响我最靓.",
        "雨中独自打球,是嘉豪的专属浪漫.",
        "游戏可以菜,姿势必须帅.",
        "别人笑我太疯癫,我笑他人看不穿.",
        "嘉豪的世界,无需多言,懂的都懂.",
        "我从不会输,只是偶尔不想赢.",
        "嘉豪的帅,是自带滤镜的."
    ],
    medium: [
        "别碰我的手,这上面封印着颠覆世界的力量.",
        "月光是铠甲,阴影是武器,十三点钟声敲响便是我审判之时.",
        "这个世界的虚伪,只有我能看穿,凡人不配懂我的使命.",
        "孤独是强者的代价,巅峰之上从来只有寒风作伴.",
        "我和你们不一样,血液里流淌着古老契约,注定背负沉重宿命.",
        "别用世俗眼光看我,你嘲笑的妄想是未来拯救世界的唯一希望.",
        "白板一开代码一敲,我是计算机嘉豪,低调又神秘.",
        "军训场上顺拐也不怕,嘉豪的自信从不被细节打败.",
        "食堂走秀走廊虚空打碟,嘉豪的日常就是这么与众不同.",
        "耳机一戴谁都不爱,口罩一摘气场全开."
    ],
    hard: [
        "古之立大事者,不惟有超世之才,亦必有坚忍不拔之志.",
        "夫君子之行,静以修身,俭以养德,非淡泊无以明志,非宁静无以致远.",
        "博学之,审问之,慎思之,明辨之,笃行之.",
        "业精于勤,荒于嬉;行成于思,毁于随.",
        "天将降大任于是人也,必先苦其心志,劳其筋骨,饿其体肤,空乏其身.",
        "士不可以不弘毅,任重而道远.仁以为己任,不亦重乎?死而后已,不亦远乎?",
        "君子坦荡荡,小人长戚戚.君子之交淡如水,小人之交甘若醴.",
        "博学而笃志,切问而近思,仁在其中矣.",
        "知者不惑,仁者不忧,勇者不惧.",
        "逝者如斯夫,不舍昼夜.吾尝终日不食,终夜不寝,以思,无益,不如学也."
    ]
};

let currentText = "";
let currentIndex = 0;
let startTime = null;
let errors = 0;
let isStarted = false;
let intervalId = null;

const textDisplay = document.getElementById('textDisplay');
const typingInput = document.getElementById('typingInput');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const newTextBtn = document.getElementById('newTextBtn');
const resultsModal = document.getElementById('resultsModal');
const playAgainBtn = document.getElementById('playAgainBtn');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const timeDisplay = document.getElementById('time');
const progressFill = document.getElementById('progressFill');
const finalWpm = document.getElementById('finalWpm');
const finalAccuracy = document.getElementById('finalAccuracy');
const finalTime = document.getElementById('finalTime');
const finalErrors = document.getElementById('finalErrors');
const diffBtns = document.querySelectorAll('.diff-btn');

const playMusicBtn = document.getElementById('playMusicBtn');
const pauseMusicBtn = document.getElementById('pauseMusicBtn');
const volumeSlider = document.getElementById('volumeSlider');

const audio = new Audio('assets/audio/bgm.mp3');
audio.loop = true;
audio.volume = 0.5;

let currentDifficulty = 'easy';

playMusicBtn.addEventListener('click', () => {
    audio.play().catch(err => {
        console.log('自动播放被阻止，请先与页面交互');
    });
});

pauseMusicBtn.addEventListener('click', () => {
    audio.pause();
});

volumeSlider.addEventListener('input', (e) => {
    audio.volume = e.target.value / 100;
});

diffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (isStarted) return;
        
        diffBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentDifficulty = btn.dataset.difficulty;
        loadNewText();
    });
});

function loadNewText() {
    const textsList = texts[currentDifficulty];
    currentText = textsList[Math.floor(Math.random() * textsList.length)];
    currentIndex = 0;
    errors = 0;
    isStarted = false;
    startTime = null;
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    
    updateTextDisplay();
    typingInput.value = '';
    typingInput.disabled = false;
    typingInput.focus();
    updateStats(0, 100, 0);
    progressFill.style.width = '0%';
    
    if (resultsModal.classList.contains('show')) {
        resultsModal.classList.remove('show');
    }
}

function updateTextDisplay() {
    textDisplay.innerHTML = currentText.split('').map((char, index) => {
        let className = 'char remaining';
        if (index < currentIndex) {
            className = 'char correct';
        } else if (index === currentIndex) {
            className = 'char current';
        }
        return `<span class="${className}">${escapeHtml(char)}</span>`;
    }).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updateStats(wpm, accuracy, time) {
    wpmDisplay.textContent = wpm;
    accuracyDisplay.textContent = accuracy;
    timeDisplay.textContent = String(time).padStart(2, '0');
}

function calculateWpm(timeElapsed) {
    if (timeElapsed === 0) return 0;
    const minutes = timeElapsed / 60;
    const wordsTyped = currentIndex / 5;
    return Math.round(wordsTyped / minutes) || 0;
}

function calculateAccuracy() {
    if (currentIndex === 0) return 100;
    return Math.round(((currentIndex - errors) / currentIndex) * 100);
}

function startTimer() {
    startTime = Date.now();
    intervalId = setInterval(() => {
        const timeElapsed = Math.floor((Date.now() - startTime) / 1000);
        const wpm = calculateWpm(timeElapsed);
        const accuracy = calculateAccuracy();
        updateStats(wpm, accuracy, timeElapsed);
    }, 100);
}

function showResults() {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    
    const timeElapsed = Math.floor((Date.now() - startTime) / 1000);
    const wpm = calculateWpm(timeElapsed);
    const accuracy = calculateAccuracy();
    
    finalWpm.textContent = wpm;
    finalAccuracy.textContent = accuracy + '%';
    finalTime.textContent = timeElapsed + '秒';
    finalErrors.textContent = errors;
    
    resultsModal.classList.add('show');
}

let isComposing = false;

typingInput.addEventListener('compositionstart', () => {
    isComposing = true;
});

typingInput.addEventListener('compositionend', () => {
    isComposing = false;
    const input = typingInput.value;
    
    if (!isStarted && input.length > 0) {
        isStarted = true;
        startTimer();
    }
    
    processInput(input);
});

typingInput.addEventListener('input', (e) => {
    if (isComposing) return;
    
    const input = e.target.value;
    
    if (!isStarted && input.length > 0) {
        isStarted = true;
        startTimer();
    }
    
    processInput(input);
});

function processInput(input) {
    const targetSubstring = currentText.substring(0, input.length);
    
    if (input === targetSubstring) {
        currentIndex = input.length;
        updateTextDisplay();
        progressFill.style.width = `${(currentIndex / currentText.length) * 100}%`;
        
        if (currentIndex >= currentText.length) {
            typingInput.disabled = true;
            showResults();
        }
    } else {
        const lastTypedChar = input[input.length - 1];
        const expectedChar = currentText[input.length - 1];
        
        if (lastTypedChar !== expectedChar) {
            errors++;
        }
        
        currentIndex = input.length;
        updateTextDisplay();
        progressFill.style.width = `${(currentIndex / currentText.length) * 100}%`;
    }
}

typingInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !isStarted) {
        e.preventDefault();
        startBtn.click();
    }
});

startBtn.addEventListener('click', () => {
    loadNewText();
});

resetBtn.addEventListener('click', () => {
    loadNewText();
});

newTextBtn.addEventListener('click', () => {
    loadNewText();
});

playAgainBtn.addEventListener('click', () => {
    loadNewText();
});

document.addEventListener('DOMContentLoaded', () => {
    loadNewText();
});