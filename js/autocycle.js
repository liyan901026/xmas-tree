/**
 * 自动演示轮播（降级模式）。
 *
 * 摄像头不可用 / 未授权 / 手势模型加载失败时启用：树自己循环
 * 聚合 → 散开 → 放大一张照片，保证没有摄像头也能看到完整效果。
 * 与 demo.js 的区别：不隐藏 UI，按钮照常可用；用户点过按钮后
 * 暂停轮播 45 秒再恢复，避免和用户抢控制权。
 */
import { STATE } from './config.js';

const SEQUENCE = [
    { mode: 'TREE', hold: 6 },
    { mode: 'SCATTER', hold: 5 },
    { mode: 'FOCUS', hold: 4 },
];

const MANUAL_PAUSE_SECONDS = 45;

let active = false;
let step = 0;
let elapsed = 0;
let manualUntil = 0; // performance.now()/1000 基准的时间戳

export function startAutoCycle() {
    if (active) return;
    active = true;
    step = 0;
    elapsed = 0;
    console.info('[tree] 自动演示轮播已启用（无摄像头降级模式）');
}

export function isAutoCycle() {
    return active;
}

/** 用户手动点了按钮 / 按了键：暂停轮播一段时间。 */
export function noteManualControl() {
    manualUntil = performance.now() / 1000 + MANUAL_PAUSE_SECONDS;
    elapsed = 0;
}

export function updateAutoCycle(dt, pickFocusTarget) {
    if (!active) return;
    if (performance.now() / 1000 < manualUntil) return;

    elapsed += dt;
    if (elapsed < SEQUENCE[step].hold) return;

    elapsed = 0;
    step = (step + 1) % SEQUENCE.length;
    STATE.mode = SEQUENCE[step].mode;
    STATE.focusTarget = STATE.mode === 'FOCUS' ? pickFocusTarget() : null;
}
