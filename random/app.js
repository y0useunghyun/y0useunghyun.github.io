const TILE_COUNT = 42;
const PLACED_W = 120;
const PLACED_H = 120;
const CLICK_MOVE_THRESHOLD = 8; // 이 이하로 움직이면 드래그가 아니라 클릭으로 침

const canvasArea = document.getElementById('canvas-area');
const palette = document.getElementById('palette');

const usedTiles = new Set();
const placedRects = [];
let tiles = [];
let drag = null;

function initPalette() {
    palette.innerHTML = '';
    tiles = [];

    for (let i = 1; i <= TILE_COUNT; i++) {
        const num = String(i).padStart(2, '0');
        const img = document.createElement('img');
        img.src = `image/images/random-1_${num}.gif`;
        img.className = 'palette-tile';
        img.dataset.index = i - 1;
        img.draggable = false;
        img.addEventListener('pointerdown', onTilePointerDown);
        palette.appendChild(img);
        tiles.push(img);
    }
}

function onTilePointerDown(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    if (usedTiles.has(index)) return;
    e.preventDefault();

    const ghost = document.createElement('img');
    ghost.src = e.currentTarget.src;
    ghost.className = 'drag-ghost';
    ghost.style.width = PLACED_W + 'px';
    ghost.style.height = PLACED_H + 'px';
    ghost.style.left = (e.clientX - PLACED_W / 2) + 'px';
    ghost.style.top = (e.clientY - PLACED_H / 2) + 'px';
    ghost.style.opacity = '0.8';
    document.body.appendChild(ghost);

    drag = {
        index,
        src: e.currentTarget.src,
        ghost,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
}

function getCanvasPos(clientX, clientY) {
    const r = canvasArea.getBoundingClientRect();
    return {
        x: clientX - r.left - PLACED_W / 2,
        y: clientY - r.top - PLACED_H / 2,
        over: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom,
        bw: r.width,
        bh: r.height,
    };
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function overlaps(x, y) {
    for (const r of placedRects) {
        if (x < r.x + PLACED_W && x + PLACED_W > r.x &&
            y < r.y + PLACED_H && y + PLACED_H > r.y) return true;
    }
    return false;
}

// 캔버스 안에서 겹치지 않는 자리를 무작위로 찾는다 (클릭으로 바로 올릴 때 사용)
function findOpenSpot() {
    const bw = canvasArea.clientWidth;
    const bh = canvasArea.clientHeight;
    const maxX = Math.max(0, bw - PLACED_W);
    const maxY = Math.max(0, bh - PLACED_H);

    for (let i = 0; i < 80; i++) {
        const x = Math.random() * maxX;
        const y = Math.random() * maxY;
        if (!overlaps(x, y)) return { x, y };
    }
    return null; // 캔버스가 가득 참
}

function onPointerMove(e) {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > CLICK_MOVE_THRESHOLD) {
        drag.moved = true;
    }

    drag.ghost.style.left = (e.clientX - PLACED_W / 2) + 'px';
    drag.ghost.style.top = (e.clientY - PLACED_H / 2) + 'px';

    const pos = getCanvasPos(e.clientX, e.clientY);
    if (pos.over) {
        const cx = clamp(pos.x, 0, pos.bw - PLACED_W);
        const cy = clamp(pos.y, 0, pos.bh - PLACED_H);
        const blocked = overlaps(cx, cy);
        drag.ghost.style.opacity = blocked ? '0.3' : '0.8';
        canvasArea.classList.toggle('reject', blocked);
    } else {
        drag.ghost.style.opacity = '0.8';
        canvasArea.classList.remove('reject');
    }
}

function onPointerUp(e) {
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
    if (!drag) return;

    if (drag.moved) {
        // 드래그해서 놓은 경우 — 놓은 자리 그대로
        const pos = getCanvasPos(e.clientX, e.clientY);
        if (pos.over) {
            const cx = clamp(pos.x, 0, pos.bw - PLACED_W);
            const cy = clamp(pos.y, 0, pos.bh - PLACED_H);
            if (!overlaps(cx, cy)) placeImage(drag.index, drag.src, cx, cy, false);
        }
    } else {
        // 그냥 클릭한 경우 — 드래그를 모르는 사람도 바로 조립되게, 빈 자리에 바로 올려준다
        const spot = findOpenSpot();
        if (spot) placeImage(drag.index, drag.src, spot.x, spot.y, true);
    }

    drag.ghost.remove();
    drag = null;
    canvasArea.classList.remove('reject');
}

function overlapsExcluding(x, y, exceptRect) {
    for (const r of placedRects) {
        if (r === exceptRect) continue;
        if (x < r.x + PLACED_W && x + PLACED_W > r.x &&
            y < r.y + PLACED_H && y + PLACED_H > r.y) return true;
    }
    return false;
}

let movingDrag = null;

// 캔버스에 올라간 조각을 다시 드래그로 옮길 수 있게 함 — 클릭으로 랜덤 자리에
// 놓인 조각도 원하는 위치로 재배치 가능해야 조립 결과를 사람이 직접 통제할 수 있다.
function onPlacedPointerDown(e) {
    e.preventDefault();
    const img = e.currentTarget;
    const rect = img._rect;
    movingDrag = {
        img,
        rect,
        startX: rect.x,
        startY: rect.y,
        startClientX: e.clientX,
        startClientY: e.clientY,
        nx: rect.x,
        ny: rect.y,
    };
    img.classList.add('dragging');
    document.addEventListener('pointermove', onPlacedPointerMove);
    document.addEventListener('pointerup', onPlacedPointerUp);
}

function onPlacedPointerMove(e) {
    if (!movingDrag) return;
    const bw = canvasArea.clientWidth;
    const bh = canvasArea.clientHeight;
    const dx = e.clientX - movingDrag.startClientX;
    const dy = e.clientY - movingDrag.startClientY;
    const nx = clamp(movingDrag.startX + dx, 0, bw - PLACED_W);
    const ny = clamp(movingDrag.startY + dy, 0, bh - PLACED_H);
    movingDrag.nx = nx;
    movingDrag.ny = ny;
    movingDrag.img.style.left = nx + 'px';
    movingDrag.img.style.top = ny + 'px';
    canvasArea.classList.toggle('reject', overlapsExcluding(nx, ny, movingDrag.rect));
}

function onPlacedPointerUp(e) {
    if (!movingDrag) return;
    document.removeEventListener('pointermove', onPlacedPointerMove);
    document.removeEventListener('pointerup', onPlacedPointerUp);
    const { img, rect, nx, ny } = movingDrag;
    img.classList.remove('dragging');

    if (!overlapsExcluding(nx, ny, rect)) {
        rect.x = nx;
        rect.y = ny;
    } else {
        img.style.left = rect.x + 'px';
        img.style.top = rect.y + 'px';
    }
    canvasArea.classList.remove('reject');
    movingDrag = null;
}

function placeImage(index, src, x, y, animate) {
    usedTiles.add(index);
    tiles[index].classList.add('used');
    const rect = { x, y };
    placedRects.push(rect);

    const img = document.createElement('img');
    img.src = src;
    img.className = animate ? 'placed-img pop-in' : 'placed-img';
    img.style.left = x + 'px';
    img.style.top = y + 'px';
    img.style.width = PLACED_W + 'px';
    img.style.height = PLACED_H + 'px';
    img._rect = rect;
    img.addEventListener('pointerdown', onPlacedPointerDown);
    canvasArea.appendChild(img);

    if (animate) {
        img.addEventListener('animationend', () => img.classList.remove('pop-in'), { once: true });
    }
}

function reset() {
    canvasArea.innerHTML = '';
    placedRects.length = 0;
    usedTiles.clear();
    tiles.forEach(t => t.classList.remove('used'));
}

async function save() {
    const imgs = canvasArea.querySelectorAll('.placed-img');
    if (!imgs.length) return;

    const canvas = document.createElement('canvas');
    canvas.width = canvasArea.offsetWidth;
    canvas.height = canvasArea.offsetHeight;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const img of imgs) {
        await new Promise(resolve => {
            const i = new Image();
            i.onload = () => {
                ctx.drawImage(i, parseInt(img.style.left), parseInt(img.style.top), PLACED_W, PLACED_H);
                resolve();
            };
            i.onerror = resolve;
            i.src = img.src;
        });
    }

    try {
        const link = document.createElement('a');
        link.download = 'random.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch {
        alert('저장은 로컬 서버 환경에서 작동합니다. (Live Server 등)');
    }
}

document.getElementById('reset-btn').addEventListener('click', reset);
document.getElementById('save-btn').addEventListener('click', save);

initPalette();
