const COUNT = 42;
const SIZE = 120;

const canvas = document.getElementById('canvas');
const palette = document.getElementById('palette');

const overlaps = (x, y, except) =>
  [...canvas.children].some(p => p !== except &&
    Math.abs(p.offsetLeft - x) < SIZE && Math.abs(p.offsetTop - y) < SIZE);

// 누르면 빈 자리에 하나 올라간다
function place(tile) {
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * (canvas.clientWidth - SIZE);
    const y = Math.random() * (canvas.clientHeight - SIZE);
    if (overlaps(x, y)) continue;
    const img = document.createElement('img');
    img.src = tile.src;
    img.style.left = x + 'px';
    img.style.top = y + 'px';
    img.addEventListener('pointerdown', move);
    canvas.append(img);
    tile.disabled = true;
    return;
  }
}

// 올라간 조각은 끌어서 옮긴다. 겹치면 제자리로
function move(e) {
  e.preventDefault();
  const img = e.currentTarget;
  const x0 = img.offsetLeft, y0 = img.offsetTop;
  const clamp = (v, max) => Math.max(0, Math.min(max, v));
  const onMove = ev => {
    img.style.left = clamp(x0 + ev.clientX - e.clientX, canvas.clientWidth - SIZE) + 'px';
    img.style.top = clamp(y0 + ev.clientY - e.clientY, canvas.clientHeight - SIZE) + 'px';
  };
  document.addEventListener('pointermove', onMove);
  document.addEventListener('pointerup', () => {
    document.removeEventListener('pointermove', onMove);
    if (overlaps(img.offsetLeft, img.offsetTop, img)) {
      img.style.left = x0 + 'px';
      img.style.top = y0 + 'px';
    }
  }, { once: true });
}

for (let i = 1; i <= COUNT; i++) {
  const tile = document.createElement('input');
  tile.type = 'image';
  tile.alt = i;
  tile.src = `image/images/random-1_${String(i).padStart(2, '0')}.gif`;
  tile.onclick = () => place(tile);
  palette.append(tile);
}

document.getElementById('reset').onclick = () => {
  canvas.replaceChildren();
  palette.querySelectorAll('input').forEach(t => t.disabled = false);
};

document.getElementById('save').onclick = () => {
  const out = document.createElement('canvas');
  out.width = canvas.clientWidth;
  out.height = canvas.clientHeight;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, out.width, out.height);
  for (const img of canvas.children) ctx.drawImage(img, img.offsetLeft, img.offsetTop, SIZE, SIZE);
  const a = document.createElement('a');
  a.download = 'random.png';
  a.href = out.toDataURL();
  a.click();
};
