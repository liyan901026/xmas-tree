/**
 * 背景音乐：用 WebAudio 实时合成《We Wish You a Merry Christmas》。
 *
 * 这首曲子是传统圣诞颂歌，曲调本身属公版（public domain）；
 * 这里没有任何录音文件，全部音符由振荡器现场合成，因此不存在录音版权问题。
 * 默认静音，只有用户点「音乐」按钮才开始播放（浏览器自动播放策略也要求这样）。
 */

const FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    G4: 392.0, A4: 440.0, Bb4: 466.16, C5: 523.25,
};

// [音名, 拍数]。主歌循环 + 一段 "Good tidings" 间奏。
const MELODY = [
    // We wish you a Merry Christmas (x3 的第一遍旋律)
    ['C4', 1], ['F4', 1], ['F4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 0.5],
    ['D4', 1], ['D4', 1],
    ['G4', 1], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5],
    ['E4', 1], ['C4', 1],
    ['A4', 1], ['A4', 0.5], ['Bb4', 0.5], ['A4', 0.5], ['G4', 0.5],
    ['F4', 1], ['D4', 1], ['C4', 2],
    // Good tidings we bring
    ['C4', 1], ['F4', 1], ['F4', 1], ['F4', 1],
    ['E4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
    ['C4', 1],
    ['G4', 1], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5],
    ['E4', 1], ['C4', 2],
    // 再回到主歌收尾
    ['C4', 1], ['F4', 1], ['F4', 0.5], ['G4', 0.5], ['F4', 0.5], ['E4', 0.5],
    ['D4', 1], ['D4', 1],
    ['G4', 1], ['G4', 0.5], ['A4', 0.5], ['G4', 0.5], ['F4', 0.5],
    ['E4', 1], ['C4', 1],
    ['A4', 1], ['A4', 0.5], ['Bb4', 0.5], ['A4', 0.5], ['G4', 0.5],
    ['F4', 1], ['D4', 1], ['C4', 2],
];

const BEAT = 0.4; // 每拍秒数

let ctx = null;
let master = null;
let playing = false;
let timer = null;
let stepIndex = 0;
let nextTime = 0;

function ensureContext() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
}

function playNote(freq, t, dur) {
    // 主音：三角波（接近音乐盒的柔和音色）；副音：低八度正弦垫底
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = freq / 2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.35, t + dur * 0.6);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;

    osc.connect(gain);
    sub.connect(subGain);
    subGain.connect(gain);
    gain.connect(master);

    osc.start(t);
    sub.start(t);
    osc.stop(t + dur + 0.05);
    sub.stop(t + dur + 0.05);
}

function schedule() {
    // 提前 0.15s 排音符，避免 setInterval 抖动造成断音
    while (nextTime < ctx.currentTime + 0.15) {
        const [name, beats] = MELODY[stepIndex];
        playNote(FREQ[name], nextTime, beats * BEAT * 0.95);
        nextTime += beats * BEAT;
        stepIndex = (stepIndex + 1) % MELODY.length;
    }
}

/** 切换播放/停止。返回切换后的状态（true = 正在播放）。 */
export function toggleMusic() {
    if (!playing) {
        ensureContext();
        if (ctx.state === 'suspended') ctx.resume();
        stepIndex = 0;
        nextTime = ctx.currentTime + 0.05;
        schedule();
        timer = setInterval(schedule, 90);
        playing = true;
    } else {
        clearInterval(timer);
        timer = null;
        if (ctx) ctx.suspend();
        playing = false;
    }
    return playing;
}

export function isMusicPlaying() {
    return playing;
}
