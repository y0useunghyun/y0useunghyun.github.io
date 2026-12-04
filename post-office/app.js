// ── 로그인 상태 ──
const kpUser   = localStorage.getItem('kp_user');
const btnLogin = document.getElementById('btn-login');
const alarmDot = document.getElementById('alarm-dot');

if (kpUser) {
  btnLogin.innerHTML = `<div class="hdr-avatar">${kpUser.charAt(0)}</div>`;
  btnLogin.addEventListener('click', () => {
    document.querySelector('[data-tab="mypage"]').click();
  });
  const greetingEl = document.getElementById('greeting-text');
  if (greetingEl) {
    greetingEl.innerHTML = `<strong>${kpUser} 고객님,</strong><br>오늘도 행복한 하루 되세요!`;
  }
  const myName   = document.getElementById('my-profile-name');
  const myAvatar = document.getElementById('my-avatar-lg');
  if (myName)   myName.textContent   = kpUser;
  if (myAvatar) myAvatar.textContent = kpUser.charAt(0);
  // 알림 있으면 점 표시
  alarmDot.classList.add('visible');
} else {
  btnLogin.addEventListener('click', () => {
    window.location.href = 'login.html';
  });
}

// ── 알림 바텀시트 ──
const modalAlarm  = document.getElementById('modal-alarm');
const alarmSheet  = document.getElementById('alarm-sheet');

function openAlarm() { modalAlarm.classList.add('active'); }
function closeAlarm() {
  alarmSheet.style.transform = '';
  alarmSheet.style.transition = '';
  modalAlarm.style.background = '';
  modalAlarm.style.transition = '';
  modalAlarm.classList.remove('active');
}

document.getElementById('btn-alarm').addEventListener('click', () => {
  if (kpUser) openAlarm();
});

modalAlarm.addEventListener('click', e => {
  if (e.target === modalAlarm) closeAlarm();
});

document.getElementById('btn-read-all').addEventListener('click', () => {
  document.querySelectorAll('.noti-item.unread').forEach(el => el.classList.remove('unread'));
  document.querySelectorAll('.noti-unread-mark').forEach(el => el.remove());
  alarmDot.classList.remove('visible');
});

// 드래그 투 디스미스 (알림 시트)
let aDragStart = 0, aDragDy = 0, aDragging = false;
alarmSheet.addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return;
  aDragging = true; aDragStart = e.clientY; aDragDy = 0;
  alarmSheet.style.transition = 'none';
  modalAlarm.style.transition = 'none';
  alarmSheet.setPointerCapture(e.pointerId);
});
alarmSheet.addEventListener('pointermove', e => {
  if (!aDragging) return;
  aDragDy = Math.max(0, e.clientY - aDragStart);
  const ratio = Math.min(aDragDy / alarmSheet.offsetHeight, 1);
  alarmSheet.style.transform = `translateY(${aDragDy}px)`;
  modalAlarm.style.background = `rgba(0,0,0,${0.45 * (1 - ratio)})`;
});
alarmSheet.addEventListener('pointerup', () => {
  if (!aDragging) return;
  aDragging = false;
  alarmSheet.style.transition = `transform 380ms ${EASE_OUT}`;
  if (aDragDy >= alarmSheet.offsetHeight * 2 / 3) {
    modalAlarm.style.transition = 'background 380ms ease';
    modalAlarm.style.background = 'rgba(0,0,0,0)';
    alarmSheet.style.transform = `translateY(${alarmSheet.offsetHeight}px)`;
    setTimeout(() => closeAlarm(), 380);
  } else {
    alarmSheet.style.transform = 'translateY(0)';
    setTimeout(() => {
      alarmSheet.style.transform = '';
      alarmSheet.style.transition = '';
    }, 380);
  }
});
alarmSheet.addEventListener('pointercancel', () => { aDragging = false; closeAlarm(); });

// ── 상태바 시계 ──
function updateClock() {
  const now = new Date();
  const h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('sb-time').textContent = `${h}:${m}`;
}
updateClock();
setInterval(updateClock, 1000);

// ── 배터리 (Battery API, 미지원 시 70% 고정) ──
const fillEl = document.getElementById('sb-battery-fill');
const pctEl  = document.getElementById('sb-battery-pct');

function setBattery(level) {
  const pct = Math.round(level * 100);
  fillEl.style.width = pct + '%';
  pctEl.textContent  = pct;
  // 20% 이하이면 빨간색
  fillEl.style.background = pct <= 20 ? '#ff3b30' : '#1c1c1e';
}

if ('getBattery' in navigator) {
  navigator.getBattery().then(bat => {
    setBattery(bat.level);
    bat.addEventListener('levelchange', () => setBattery(bat.level));
  });
}

// ── 탭 전환 ──
const navItems = document.querySelectorAll('.nav-item');
const tabPanels = document.querySelectorAll('.tab-panel');

navItems.forEach(item => {
  item.addEventListener('click', function () {
    navItems.forEach(n => n.classList.remove('active'));
    this.classList.add('active');
    tabPanels.forEach(p => p.classList.remove('active'));
    const panel = document.getElementById('tab-' + this.dataset.tab);
    if (panel) panel.classList.add('active');
    
    if (this.dataset.tab === 'map' && window.poMap) {
      setTimeout(() => window.poMap.invalidateSize(), 50);
    }
  });
});


// ── 바텀시트 엘리먼트 ──
const modalParcel  = document.getElementById('modal-parcel');
const modalConfirm = document.getElementById('modal-parcel-confirm');
const parcelSheet  = modalParcel.querySelector('.modal-sheet');

const modalEms  = document.getElementById('modal-ems');
const emsConfirm = document.getElementById('modal-ems-confirm');
const emsSheet  = modalEms ? modalEms.querySelector('.modal-sheet') : null;

document.querySelectorAll('.img-box').forEach(btn => {
  const text = btn.querySelector('span').textContent.trim();
  if (text === '국내소포접수') {
    btn.addEventListener('click', () => modalParcel.classList.add('active'));
  } else if (text === 'EMS 국제우편') {
    btn.addEventListener('click', () => modalEms.classList.add('active'));
  } else if (text === '등기통상') {
    btn.addEventListener('click', () => modalRegistered.classList.add('active'));
  }
});

modalConfirm.addEventListener('click', () => {
  closeParcelModal();
  setTimeout(() => { window.location.href = 'preregister.html'; }, 320);
});
modalParcel.addEventListener('click', e => {
  if (e.target === modalParcel) closeParcelModal();
});

function closeParcelModal() {
  parcelSheet.style.transform = '';
  parcelSheet.style.transition = '';
  modalParcel.style.background = '';
  modalParcel.style.transition = '';
  modalParcel.classList.remove('active');
}

if (emsConfirm) {
  emsConfirm.addEventListener('click', () => {
    closeEmsModal();
    setTimeout(() => { window.location.href = 'ems-register.html'; }, 320);
  });
  modalEms.addEventListener('click', e => {
    if (e.target === modalEms) closeEmsModal();
  });
}

function closeEmsModal() {
  if (!emsSheet) return;
  emsSheet.style.transform = '';
  emsSheet.style.transition = '';
  modalEms.style.background = '';
  modalEms.style.transition = '';
  modalEms.classList.remove('active');
}

// ── 바텀시트 드래그 투 디스미스 ──
const EASE_OUT = 'cubic-bezier(0.25,1,0.5,1)';

function attachDragToDismiss(modal, sheet, closeFunc) {
  if (!modal || !sheet) return;
  let dragStartY = 0, dragDy = 0, isDragging = false;

  sheet.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    isDragging = true;
    dragStartY = e.clientY;
    dragDy = 0;
    sheet.style.transition = 'none';
    modal.style.transition = 'none';
    sheet.setPointerCapture(e.pointerId);
  });

  sheet.addEventListener('pointermove', e => {
    if (!isDragging) return;
    dragDy = Math.max(0, e.clientY - dragStartY);
    const ratio = Math.min(dragDy / sheet.offsetHeight, 1);
    sheet.style.transform = `translateY(${dragDy}px)`;
    modal.style.background = `rgba(0,0,0,${0.45 * (1 - ratio)})`;
  });

  sheet.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;

    sheet.style.transition = `transform 380ms ${EASE_OUT}`;

    if (dragDy >= sheet.offsetHeight * 2 / 3) {
      modal.style.transition = 'background 380ms ease';
      modal.style.background = 'rgba(0,0,0,0)';
      sheet.style.transform = `translateY(${sheet.offsetHeight}px)`;
      setTimeout(() => closeFunc(), 380);
    } else {
      sheet.style.transform = 'translateY(0)';
      setTimeout(() => {
        sheet.style.transform = '';
        sheet.style.transition = '';
        modal.style.background = '';
        modal.style.transition = '';
      }, 380);
    }
  });

  sheet.addEventListener('pointercancel', () => {
    isDragging = false;
    closeFunc();
  });
}

attachDragToDismiss(modalParcel, parcelSheet, closeParcelModal);
attachDragToDismiss(modalEms, emsSheet, closeEmsModal);

// ── 카드 press 피드백 (pointer events) ──
document.querySelectorAll('.card-white, .card-banner').forEach(card => {
  card.addEventListener('pointerdown', () => card.style.willChange = 'transform');
  card.addEventListener('pointerup',   () => card.style.willChange = '');
  card.addEventListener('pointerleave',() => card.style.willChange = '');
});

// ── 우편함 데이터 ──
const MAIL = {
  incoming: [
    {
      id: 'in-0', type: '국제소포', tracking: '123456789012',
      status: '배송중', statusCls: 'delivering',
      stages: [
        { label: '접수', time: '05.20 09:23', state: 'done' },
        { label: '발송', time: '05.20 18:40', state: 'done' },
        { label: '통관', time: '05.21 07:15', state: 'done' },
        { label: '국내배송', time: '05.21 11:30', state: 'current' },
        { label: '배송완료', time: '', state: 'pending' },
      ],
      detail: {
        method: '국제특급(EMS)', weight: '1.2kg', fee: '35,000원',
        from: '미국 뉴욕', to: '서울 강남구',
        fullStages: [
          { label: '접수', loc: '미국 뉴욕 우체국', time: '2026.05.20 09:23', state: 'done' },
          { label: '발송', loc: '뉴욕 국제우체국', time: '2026.05.20 18:40', state: 'done' },
          { label: '항공탑재', loc: 'JFK 공항', time: '2026.05.21 02:10', state: 'done' },
          { label: '통관', loc: '인천공항 세관', time: '2026.05.21 07:15', state: 'done' },
          { label: '국내배송', loc: '강남배달국', time: '2026.05.21 11:30', state: 'current' },
          { label: '배송완료', loc: '', time: '', state: 'pending' },
        ]
      }
    },
    {
      id: 'in-1', type: '국내소포', tracking: '234567890123',
      status: '배송완료', statusCls: 'delivered',
      stages: [
        { label: '접수', time: '05.15 10:00', state: 'done' },
        { label: '집하', time: '05.15 15:20', state: 'done' },
        { label: '배송중', time: '05.16 09:00', state: 'done' },
        { label: '배송완료', time: '05.16 14:33', state: 'current' },
      ],
      detail: {
        method: '등기소포', weight: '2.3kg', fee: '5,500원',
        from: '부산 해운대구', to: '서울 강남구',
        fullStages: [
          { label: '접수', loc: '해운대우체국', time: '2026.05.15 10:00', state: 'done' },
          { label: '집하', loc: '부산우편집중국', time: '2026.05.15 15:20', state: 'done' },
          { label: '배송중', loc: '강남배달국', time: '2026.05.16 09:00', state: 'done' },
          { label: '배송완료', loc: '강남구 자택', time: '2026.05.16 14:33', state: 'current' },
        ]
      }
    },
    {
      id: 'in-2', type: '국내소포', tracking: '345678901234',
      status: '배송완료', statusCls: 'delivered',
      stages: [
        { label: '접수', time: '05.10 13:30', state: 'done' },
        { label: '집하', time: '05.10 18:00', state: 'done' },
        { label: '배송중', time: '05.11 08:45', state: 'done' },
        { label: '배송완료', time: '05.11 13:10', state: 'current' },
      ],
      detail: {
        method: '일반소포', weight: '0.8kg', fee: '4,000원',
        from: '인천 남동구', to: '서울 강남구',
        fullStages: [
          { label: '접수', loc: '인천남동우체국', time: '2026.05.10 13:30', state: 'done' },
          { label: '집하', loc: '인천우편집중국', time: '2026.05.10 18:00', state: 'done' },
          { label: '배송중', loc: '강남배달국', time: '2026.05.11 08:45', state: 'done' },
          { label: '배송완료', loc: '강남구 자택', time: '2026.05.11 13:10', state: 'current' },
        ]
      }
    },
  ],
  outgoing: [
    {
      id: 'out-0', type: '국내소포', tracking: '456789012345',
      status: '배송중', statusCls: 'delivering',
      stages: [
        { label: '접수', time: '05.21 09:10', state: 'done' },
        { label: '집하', time: '05.21 15:00', state: 'current' },
        { label: '배송중', time: '', state: 'pending' },
        { label: '배송완료', time: '', state: 'pending' },
      ],
      detail: {
        method: '일반소포', weight: '3.1kg', fee: '5,000원',
        from: '서울 강남구', to: '대전 서구',
        fullStages: [
          { label: '접수', loc: '강남우체국', time: '2026.05.21 09:10', state: 'done' },
          { label: '집하', loc: '서울우편집중국', time: '2026.05.21 15:00', state: 'current' },
          { label: '간선이동', loc: '', time: '', state: 'pending' },
          { label: '배송중', loc: '', time: '', state: 'pending' },
          { label: '배송완료', loc: '', time: '', state: 'pending' },
        ]
      }
    },
  ]
};

// ── 우편함 렌더링 ──
function stageHTML(s) {
  return `
    <div class="stage">
      <div class="stage-track">
        <div class="stage-dot ${s.state}"></div>
        <div class="stage-line"></div>
      </div>
      <div class="stage-info">
        <p class="stage-label ${s.state}">${s.label}</p>
        ${s.time ? `<p class="stage-time">${s.time}</p>` : ''}
      </div>
    </div>`;
}

function renderMailList(key) {
  const el = document.getElementById('list-' + key);
  el.innerHTML = MAIL[key].map(item => `
    <div class="mail-item" data-id="${item.id}" data-key="${key}">
      <div class="mail-head">
        <span class="mail-type">${item.type}</span>
        <span class="mail-tracking">${item.tracking}</span>
        <span class="mail-status ${item.statusCls}">${item.status}</span>
        <svg class="mail-chevron" width="7" height="12" viewBox="0 0 7 12" fill="none">
          <path d="M1 1l5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="mail-body">
        <div class="mail-body-inner">
          <div class="stages">${item.stages.map(stageHTML).join('')}</div>
          <button class="btn-detail-link" data-id="${item.id}" data-key="${key}">
            상세 정보 보기
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 3l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>`).join('');
}

renderMailList('incoming');
renderMailList('outgoing');

// ── 우편함 탭 전환 ──
document.querySelectorAll('.mb-tab').forEach(tab => {
  tab.addEventListener('click', function () {
    document.querySelectorAll('.mb-tab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    document.querySelectorAll('.mb-list').forEach(l => l.classList.remove('active'));
    document.getElementById('list-' + this.dataset.list).classList.add('active');
  });
});

// ── 아코디언 ──
document.getElementById('mb-scroll').addEventListener('click', function (e) {
  const detailBtn = e.target.closest('.btn-detail-link');
  if (detailBtn) {
    e.stopPropagation();
    const id  = detailBtn.dataset.id;
    const key = detailBtn.dataset.key;
    openDetail(id, key);
    return;
  }
  const head = e.target.closest('.mail-head');
  if (!head) return;
  const item = head.closest('.mail-item');
  const wasOpen = item.classList.contains('open');
  document.querySelectorAll('.mail-item.open').forEach(i => i.classList.remove('open'));
  if (!wasOpen) item.classList.add('open');
});

// ── 상세 패널 ──
const detailPanel = document.getElementById('detail-panel');
const dpScroll    = document.getElementById('dp-scroll');
const dpTitle     = document.getElementById('dp-title');

function openDetail(id, key) {
  const item = MAIL[key].find(m => m.id === id);
  dpTitle.textContent = item.tracking;

  dpScroll.innerHTML = `
    <div class="dp-tracking-card">
      <p class="dp-tracking-num">${item.tracking}</p>
      <p class="dp-tracking-type">${item.type} · <span style="color:${item.statusCls === 'delivering' ? '#E9002B' : '#1A9B45'};font-weight:700;">${item.status}</span></p>
    </div>
    <div class="dp-info-card">
      <div class="dp-info-row"><span class="dp-info-key">발송방법</span><span class="dp-info-val">${item.detail.method}</span></div>
      <div class="dp-info-row"><span class="dp-info-key">발송지</span><span class="dp-info-val">${item.detail.from}</span></div>
      <div class="dp-info-row"><span class="dp-info-key">도착지</span><span class="dp-info-val">${item.detail.to}</span></div>
      <div class="dp-info-row"><span class="dp-info-key">무게</span><span class="dp-info-val">${item.detail.weight}</span></div>
      <div class="dp-info-row"><span class="dp-info-key">요금</span><span class="dp-info-val">${item.detail.fee}</span></div>
    </div>
    <div class="dp-stages-card">
      <p class="dp-stages-title">배송 단계</p>
      <div class="stages">${item.detail.fullStages.map(s => `
        <div class="stage">
          <div class="stage-track">
            <div class="stage-dot ${s.state}"></div>
            <div class="stage-line"></div>
          </div>
          <div class="stage-info">
            <p class="stage-label ${s.state}">${s.label}${s.loc ? ` <span style="font-size:12px;font-weight:400;color:#B0B8C1;">· ${s.loc}</span>` : ''}</p>
            ${s.time ? `<p class="stage-time">${s.time}</p>` : ''}
          </div>
        </div>`).join('')}
      </div>
    </div>`;

  dpScroll.scrollTop = 0;
  detailPanel.classList.add('open');
}

document.getElementById('dp-back').addEventListener('click', () => {
  detailPanel.classList.remove('open');
});

// ── 로그아웃 ──
const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
  btnLogout.addEventListener('click', () => {
    localStorage.removeItem('kp_user');
    window.location.href = 'login.html';
  });
}

// ── 로고 클릭 → 홈 탭 ──
document.getElementById('hdr-logo').addEventListener('click', () => {
  document.querySelector('.nav-item[data-tab="home"]').click();
});

// ── 등기통상 안내 모달 ──
const modalRegistered  = document.getElementById('modal-registered');
const registeredSheet  = document.getElementById('registered-sheet');

function closeRegisteredModal() {
  registeredSheet.style.transform = '';
  registeredSheet.style.transition = '';
  modalRegistered.style.background = '';
  modalRegistered.style.transition = '';
  modalRegistered.classList.remove('active');
}

document.getElementById('modal-registered-confirm').addEventListener('click', () => {
  closeRegisteredModal();
  setTimeout(() => { window.location.href = 'registered-register.html'; }, 320);
});

modalRegistered.addEventListener('click', e => {
  if (e.target === modalRegistered) closeRegisteredModal();
});

attachDragToDismiss(modalRegistered, registeredSheet, closeRegisteredModal);

// ── 배송 조회 바텀시트 ──
const modalTracking   = document.getElementById('modal-tracking');
const trackingSheet   = document.getElementById('tracking-sheet');
const trackingInput   = document.getElementById('tracking-input');
const trackingClear   = document.getElementById('tracking-clear');
const trackingSearchBtn = document.getElementById('tracking-search-btn');
const trackingResult  = document.getElementById('tracking-result');

function openTracking() {
  trackingResult.innerHTML = '';
  trackingInput.value = '';
  trackingClear.classList.remove('visible');
  trackingSearchBtn.disabled = true;
  modalTracking.classList.add('active');
  setTimeout(() => trackingInput.focus(), 400);
}

function closeTracking() {
  trackingSheet.style.transform = '';
  trackingSheet.style.transition = '';
  modalTracking.style.background = '';
  modalTracking.style.transition = '';
  modalTracking.classList.remove('active');
}

document.getElementById('card-tracking').addEventListener('click', openTracking);
modalTracking.addEventListener('click', e => { if (e.target === modalTracking) closeTracking(); });

trackingInput.addEventListener('input', function () {
  const val = this.value.replace(/\D/g, '').slice(0, 13);
  this.value = val;
  trackingClear.classList.toggle('visible', val.length > 0);
  trackingSearchBtn.disabled = val.length < 4;
  if (trackingResult.innerHTML) trackingResult.innerHTML = '';
});

trackingClear.addEventListener('click', () => {
  trackingInput.value = '';
  trackingClear.classList.remove('visible');
  trackingSearchBtn.disabled = true;
  trackingResult.innerHTML = '';
  trackingInput.focus();
});

trackingInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !trackingSearchBtn.disabled) doTrackingSearch();
});
trackingSearchBtn.addEventListener('click', doTrackingSearch);

function doTrackingSearch() {
  const num = trackingInput.value.trim();
  const allMail = MAIL.incoming.concat(MAIL.outgoing);
  const found = allMail.find(m => m.tracking === num);

  if (found) {
    const mailKey = MAIL.incoming.includes(found) ? 'incoming' : 'outgoing';
    trackingResult.innerHTML = `
      <div class="tracking-result-card">
        <p class="tracking-result-num">${found.tracking}</p>
        <p class="tracking-result-type">${found.type}</p>
        <p class="tracking-result-status ${found.statusCls}">${found.status}</p>
        <div class="stages" style="margin-top:16px;">
          ${found.stages.map(stageHTML).join('')}
        </div>
      </div>
      <button class="tracking-link-btn" id="tracking-detail-btn">
        우편함에서 자세히 보기
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M5 3l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>`;

    document.getElementById('tracking-detail-btn').addEventListener('click', () => {
      closeTracking();
      setTimeout(() => {
        document.querySelector('.nav-item[data-tab="mailbox"]').click();
        setTimeout(() => openDetail(found.id, mailKey), 400);
      }, 360);
    });
  } else {
    trackingResult.innerHTML = `
      <div class="tracking-empty">
        <p class="tracking-empty-title">조회된 우편물이 없어요</p>
        <p class="tracking-empty-sub">운송장 번호를 다시 확인해 주세요</p>
      </div>`;
  }
}

attachDragToDismiss(modalTracking, trackingSheet, closeTracking);

// ── 방문 예약 바텀시트 ──
const modalVisit  = document.getElementById('modal-visit');
const visitSheet  = document.getElementById('visit-sheet');
let visitDate = null;
let visitTime = null;

function openVisit() {
  visitDate = null;
  visitTime = null;
  showVisitStep(1);
  renderDateChips();
  document.getElementById('visit-date-btn').disabled = true;
  modalVisit.classList.add('active');
}

function closeVisit() {
  visitSheet.style.transform = '';
  visitSheet.style.transition = '';
  modalVisit.style.background = '';
  modalVisit.style.transition = '';
  modalVisit.classList.remove('active');
}

function showVisitStep(n) {
  [1, 2, 3].forEach(i => {
    document.getElementById(`visit-step-${i}`).style.display = i === n ? '' : 'none';
  });
}

function renderDateChips() {
  const wrap = document.getElementById('visit-date-chips');
  const DAY_KO = ['일', '월', '화', '수', '목', '금', '토'];
  const now = new Date();
  let html = '';
  let added = 0;
  let offset = 1;
  while (added < 5) {
    const d = new Date(now);
    d.setDate(now.getDate() + offset);
    offset++;
    if (d.getDay() === 0) continue; // 일요일 제외
    const mo = d.getMonth() + 1;
    const dt = d.getDate();
    const dayStr = DAY_KO[d.getDay()];
    const label = added === 0 ? '내일' : dayStr;
    const fullDate = `${mo}월 ${dt}일 (${dayStr})`;
    html += `<button class="visit-date-chip" data-date="${fullDate}">
      <span class="chip-day">${label}</span>
      <span class="chip-num">${dt}</span>
    </button>`;
    added++;
  }
  wrap.innerHTML = html;
  wrap.querySelectorAll('.visit-date-chip').forEach(chip => {
    chip.addEventListener('click', function () {
      wrap.querySelectorAll('.visit-date-chip').forEach(c => c.classList.remove('active'));
      this.classList.add('active');
      visitDate = this.dataset.date;
      document.getElementById('visit-date-btn').disabled = false;
    });
  });
}

document.getElementById('card-visit').addEventListener('click', openVisit);
modalVisit.addEventListener('click', e => { if (e.target === modalVisit) closeVisit(); });

document.getElementById('visit-date-btn').addEventListener('click', () => {
  document.getElementById('visit-date-label').textContent = visitDate;
  visitTime = null;
  document.querySelectorAll('.visit-time-opt').forEach(o => o.classList.remove('active'));
  document.getElementById('visit-time-btn').disabled = true;
  showVisitStep(2);
});

document.querySelectorAll('.visit-time-opt').forEach(opt => {
  opt.addEventListener('click', function () {
    document.querySelectorAll('.visit-time-opt').forEach(o => o.classList.remove('active'));
    this.classList.add('active');
    visitTime = this.dataset.time;
    document.getElementById('visit-time-btn').disabled = false;
  });
});

document.getElementById('visit-time-btn').addEventListener('click', () => {
  document.getElementById('visit-complete-desc').textContent =
    `${visitDate} ${visitTime}에 방문해 드릴게요`;
  showVisitStep(3);
});

document.getElementById('visit-done-btn').addEventListener('click', closeVisit);

attachDragToDismiss(modalVisit, visitSheet, closeVisit);

// ── 우체국 찾기 검색 ──
const poSearch      = document.getElementById('po-search');
const poSearchClear = document.getElementById('po-search-clear');
const poItems       = document.querySelectorAll('.po-item');
const poCount       = document.getElementById('po-count');
const poNoResult    = document.getElementById('po-no-result');

function filterPO(query) {
  const q = query.trim().toLowerCase();
  let visible = 0;
  poItems.forEach(item => {
    const match = !q ||
      item.dataset.name.toLowerCase().includes(q) ||
      item.dataset.addr.toLowerCase().includes(q);
    item.style.display = match ? '' : 'none';
    if (match) visible++;
    
    if (window.poMarkers && window.poMap) {
      const m = window.poMarkers[item.dataset.name];
      if (m) {
        if (match && !window.poMap.hasLayer(m)) m.addTo(window.poMap);
        else if (!match && window.poMap.hasLayer(m)) m.remove();
      }
    }
  });
  poCount.textContent = visible + '곳';
  poNoResult.classList.toggle('visible', visible === 0);
}

poSearch.addEventListener('input', function () {
  const hasVal = this.value.length > 0;
  poSearchClear.classList.toggle('visible', hasVal);
  filterPO(this.value);
});

poSearchClear.addEventListener('click', () => {
  poSearch.value = '';
  poSearchClear.classList.remove('visible');
  filterPO('');
  poSearch.focus();
});

// ── 지도 초기화 (Leaflet) ──
window.poMap = null;
window.poMarkers = {};

function initMap() {
  window.poMap = L.map('real-map', {
    zoomControl: false,
    attributionControl: false
  }).setView([37.4980, 127.0276], 14);

  // CartoDB Voyager 타일 (가볍고 예쁨)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
  }).addTo(window.poMap);

  const poData = [
    { id: '강남우체국', lat: 37.4952, lng: 127.0329 },
    { id: '논현우체국', lat: 37.5146, lng: 127.0384 },
    { id: '역삼우체국', lat: 37.4996, lng: 127.0360 }
  ];

  const customIcon = L.divIcon({
    className: 'custom-map-pin',
    html: `<svg width="32" height="40" viewBox="0 0 32 40" fill="none">
             <path d="M16 0C7.163 0 0 7.163 0 16C0 27 16 40 16 40C16 40 32 27 32 16C32 7.163 24.837 0 16 0Z" fill="#E9002B"/>
             <circle cx="16" cy="16" r="7" fill="white"/>
           </svg>`,
    iconSize: [32, 40],
    iconAnchor: [16, 40]
  });

  poData.forEach(po => {
    const marker = L.marker([po.lat, po.lng], { icon: customIcon }).addTo(window.poMap);
    window.poMarkers[po.id] = marker;
  });

  const locBtn = document.querySelector('.map-my-location');
  if (locBtn) {
    locBtn.addEventListener('click', () => {
      window.poMap.flyTo([37.4980, 127.0276], 15, { duration: 0.8 });
    });
  }

  poItems.forEach(item => {
    item.addEventListener('click', () => {
      const name = item.dataset.name;
      if (window.poMarkers[name]) {
        window.poMap.flyTo(window.poMarkers[name].getLatLng(), 16, { duration: 0.6 });
      }
    });
  });
}

if (document.getElementById('real-map')) {
  initMap();
}
