const directions = ['top', 'right', 'bottom', 'left', 'top-left', 'top-right', 'bottom-left', 'bottom-right'];
function thresholds(global = 10, overrides = {}) {
    const parse = (value, fallback) => { const n = Number(value); return Number.isFinite(n) && n > 0 ? n : fallback; };
    const base = parse(global, 10), explicit = Object.keys(overrides).length > 0;
    return Object.fromEntries(directions.filter(key => !explicit || Object.hasOwn(overrides, key)).map(key => [key, parse(overrides[key], base)]));
}
function direction(rect, x, y, t = thresholds()) {
    const d = { left: x - rect.left, right: rect.left + rect.width - x, top: y - rect.top, bottom: rect.top + rect.height - y };
    if (Object.values(d).some(v => v < 0)) return '';
    let best = '', score = Infinity;
    for (const key of directions.slice(4)) { const [a, b] = key.split('-'); if (d[a] <= t[key] && d[b] <= t[key] && d[a] + d[b] < score) { best = key; score = d[a] + d[b]; } }
    if (best) return best;
    for (const key of directions.slice(0, 4)) if (d[key] <= t[key] && d[key] < score) { best = key; score = d[key]; }
    return best;
}
function resize(rect, edge, dx, dy, minWidth = 10, minHeight = 10) {
    let { left, top, width, height } = rect;
    if (edge.includes('left')) { const w = Math.max(minWidth, width - dx); left += width - w; width = w; }
    if (edge.includes('right')) width = Math.max(minWidth, width + dx);
    if (edge.includes('top')) { const h = Math.max(minHeight, height - dy); top += height - h; height = h; }
    if (edge.includes('bottom')) height = Math.max(minHeight, height + dy);
    return { left, top, width, height };
}
const instances = new WeakMap();
const cursors = { left: 'ew', right: 'ew', top: 'ns', bottom: 'ns', 'top-left': 'nwse', 'bottom-right': 'nwse', 'top-right': 'nesw', 'bottom-left': 'nesw' };
const number = value => parseFloat(value) || 0;
function bounds(target) {
    const { left, top, width, height } = target.getBoundingClientRect();
    return { left, top, width, height };
}
function domApply(target, rect, start, edge) {
    const style = target.ownerDocument.defaultView.getComputedStyle(target);
    const parent = target.parentElement;
    const grid = parent && target.ownerDocument.defaultView.getComputedStyle(parent);
    const horizontal = /left|right/.test(edge), vertical = /top|bottom/.test(edge);
    if (grid?.display === 'grid') {
        const columns = grid.gridTemplateColumns.split(' ').map(number);
        const row = number(grid.gridAutoRows);
        if (horizontal && columns[0]) target.style.gridColumnEnd = 'span ' + Math.max(1, Math.min(columns.length, Math.round((rect.width + number(grid.columnGap)) / (columns[0] + number(grid.columnGap)))));
        if (vertical && row) target.style.gridRowEnd = 'span ' + Math.max(1, Math.round((rect.height + number(grid.rowGap)) / (row + number(grid.rowGap))));
        return;
    }
    const extraX = style.boxSizing === 'border-box' ? 0 : number(style.paddingLeft) + number(style.paddingRight) + number(style.borderLeftWidth) + number(style.borderRightWidth);
    const extraY = style.boxSizing === 'border-box' ? 0 : number(style.paddingTop) + number(style.paddingBottom) + number(style.borderTopWidth) + number(style.borderBottomWidth);
    if (horizontal) target.style.width = Math.max(0, rect.width - extraX) + 'px';
    if (vertical) target.style.height = Math.max(0, rect.height - extraY) + 'px';
    if (style.position !== 'static') {
        if (edge.includes('left')) { target.style.left = start.cssLeft + rect.left - start.left + 'px'; target.style.right = 'auto'; }
        if (edge.includes('top')) { target.style.top = start.cssTop + rect.top - start.top + 'px'; target.style.bottom = 'auto'; }
    }
}
export function initElement(element) {
    if (instances.has(element)) return instances.get(element);
    const abort = new AbortController(), listener = { signal: abort.signal };
    const context = { element, active: false, direction: '', left: 0, top: 0, width: 0, height: 0 };
    let drag, oldCursor = element.style.cursor, oldTouch = element.style.touchAction;
    element.style.touchAction = 'none';
    function hit(e) {
        if (element.getAttribute('resizable') === 'false') return '';
        const overrides = {};
        for (const key of directions) if (element.hasAttribute('resize-' + key)) overrides[key] = element.getAttribute('resize-' + key);
        return direction(bounds(element), e.clientX, e.clientY, thresholds(element.getAttribute('resize-threshold'), overrides));
    }
    function move(e) {
        if (!drag) { const edge = hit(e); element.style.cursor = edge ? cursors[edge] + '-resize' : oldCursor; return; }
        if (e.pointerId !== drag.id) return;
        const rect = resize(drag.start, context.direction, e.clientX - drag.x, e.clientY - drag.y);
        Object.assign(context, rect);
        domApply(element, rect, drag.start, context.direction);
    }
    function down(e) {
        if (drag || e.button !== 0 || !e.isPrimary) return;
        const edge = hit(e); if (!edge) return;
        const start = bounds(element);
        const style = element.ownerDocument.defaultView.getComputedStyle(element);
        start.cssLeft = style.left === 'auto' ? element.offsetLeft : number(style.left);
        start.cssTop = style.top === 'auto' ? element.offsetTop : number(style.top);
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start };
        Object.assign(context, { left: start.left, top: start.top, width: start.width, height: start.height, active: true, direction: edge });
        element.setPointerCapture(e.pointerId); element.setAttribute('resizing', ''); e.preventDefault(); e.stopPropagation();
    }
    function end(e, cancel = false) {
        if (!drag || e.pointerId !== drag.id) return;
        const id = drag.id; drag = null; context.active = false; element.removeAttribute('resizing');
        if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    }
    element.addEventListener('pointermove', move, listener);
    element.addEventListener('pointerdown', down, listener);
    element.addEventListener('pointerup', endEvent => end(endEvent), listener);
    element.addEventListener('pointercancel', e => end(e, true), listener);
    element.addEventListener('lostpointercapture', e => end(e, true), listener);
    element.addEventListener('pointerleave', () => { if (!drag) element.style.cursor = oldCursor; }, listener);
    context.destroy = () => { if (drag) end({ pointerId: drag.id }, true); abort.abort(); element.style.cursor = oldCursor; element.style.touchAction = oldTouch; instances.delete(element); delete element.resize; };
    element.resize = context; instances.set(element, context); return context;
}
export function autoResizeElement(element) {
    if (element.tagName === 'TEXTAREA') {
        const style = element.ownerDocument.defaultView.getComputedStyle(element);
        element.style.height = 'auto';
        const padding = number(style.paddingTop) + number(style.paddingBottom), border = number(style.borderTopWidth) + number(style.borderBottomWidth);
        element.style.height = Math.max(0, element.scrollHeight + (style.boxSizing === 'border-box' ? border : -padding)) + 'px';
    } else if (element.tagName === 'SELECT' && element.multiple) element.size = Math.max(1, element.options.length);
}
export function init({ selector = '[resizable]:not([resizable="false"])', root = document } = {}) { return Array.from(root.querySelectorAll(selector), el => initElement(el)); }
export default { init, initElement, autoResizeElement };
if (typeof document !== 'undefined') {
    const scan = node => { if (node.nodeType !== 1) return; if (node.matches('[resizable]:not([resizable="false"])')) initElement(node); init({ root: node }); if (node.matches('[height="auto"]')) autoResizeElement(node); for (const el of node.querySelectorAll('[height="auto"]')) autoResizeElement(el); };
    const start = () => { scan(document.documentElement); document.addEventListener('input', e => { if (e.target.matches?.('[height="auto"]')) autoResizeElement(e.target); }); new MutationObserver(records => { for (const r of records) { if (r.type === 'attributes') { if (r.attributeName === 'resizable') { if (r.target.matches('[resizable]:not([resizable="false"])')) initElement(r.target); else instances.get(r.target)?.destroy(); } else if (r.target.matches('[height="auto"]')) autoResizeElement(r.target); } else { for (const n of r.removedNodes) { if (n.nodeType !== 1 || n.isConnected) continue; instances.get(n)?.destroy(); for (const el of n.querySelectorAll('[resizable]')) instances.get(el)?.destroy(); } for (const n of r.addedNodes) scan(n); if (r.target.matches?.('select[height="auto"]')) autoResizeElement(r.target); } } }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['resizable', 'height'] }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
}
