/**
 * 祝福语定制：从 URL 参数读取收礼人姓名与祝福语。
 *
 * 这是接单生产的核心机制 —— 每单只需换照片并生成一条带参数的链接：
 *   ?name=小雨&text=圣诞快乐
 * 不带参数时用样板示例文字。内容一律走 textContent 赋值，不拼 HTML，防注入。
 */

const DEFAULT_NAME = '小雨';
const DEFAULT_TEXT = '圣诞快乐，愿往后的每一个冬天，都有人陪你看雪。';

export function initGreeting() {
    const params = new URLSearchParams(location.search);
    const name = sanitize(params.get('name'), DEFAULT_NAME, 16);
    const text = sanitize(params.get('text'), DEFAULT_TEXT, 60);

    const nameEl = document.getElementById('greeting-name');
    const textEl = document.getElementById('greeting-text');
    if (nameEl) nameEl.textContent = name ? `To · ${name}` : '';
    if (textEl) textEl.textContent = text;

    document.title = name
        ? `给${name}的粒子圣诞树 · Merry Christmas`
        : '赛博粒子圣诞树 · Merry Christmas';

    return { name, text };
}

function sanitize(value, fallback, maxLen) {
    if (!value) return fallback;
    const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
    return cleaned || fallback;
}
