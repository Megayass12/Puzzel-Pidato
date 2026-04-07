// ===== DATA PIDATO =====
const modes = [
  {
    id: 'resmi',
    label: 'Pidato Resmi',
    parts: [
      {
        struct: 'Salam Pambuka',
        contoh: '"Assalamu\'alaikum wr. wb., para rawuh ingkang minulya."'
      },
      {
        struct: 'Puji Syukur',
        contoh: '"Puji syukur konjuk dhumateng Gusti Allah ingkang Maha Agung."'
      },
      {
        struct: 'Atur Pambuka / Tujuan',
        contoh: '"Ing wekdal punika, kula badhe atur palapuran bab..."'
      },
      {
        struct: 'Isi / Surasa Pidato',
        contoh: '"Wonten ing acara menika, kita badhe ngrembag bab..."'
      },
      {
        struct: 'Panutup / Kesimpulan',
        contoh: '"Mekaten atur kula, mugi-mugi saget migunani."'
      },
      {
        struct: 'Atur Panuwun',
        contoh: '"Kula aturaken agunging panuwun dhumateng para rawuh."'
      },
      {
        struct: 'Salam Panutup',
        contoh: '"Wassalamu\'alaikum wr. wb., nuwun."'
      }
    ]
  },
  // {
  //   id: 'takresmi',
  //   label: 'Pidato Tak Resmi',
  //   parts: [
  //     {
  //       struct: 'Salam Pambuka',
  //       contoh: '"Halo kabeh, sugeng pepanggihan ing wekdal iki!"'
  //     },
  //     {
  //       struct: 'Pambuka / Basa-Basi',
  //       contoh: '"Seneng banget bisa kumpul karo sedulur-sedulur kabeh ing kene."'
  //     },
  //     {
  //       struct: 'Isi / Pokok Omong',
  //       contoh: '"Aku arep crita babagan pengalaman kita bebarengan nalika..."'
  //     },
  //     {
  //       struct: 'Guyonan / Cerita Ringan',
  //       contoh: '"Eling ora nalika kita padha lucu-lucuan lan guguyu..."'
  //     },
  //     {
  //       struct: 'Pesen / Harapan',
  //       contoh: '"Muga-muga persahabatan kita tetep langgeng selawase."'
  //     },
  //     {
  //       struct: 'Atur Panuwun',
  //       contoh: '"Matur nuwun wis gelem ngrungokake omongku iki."'
  //     },
  //     {
  //       struct: 'Salam Panutup',
  //       contoh: '"Yasuwis, tetep semangat ya kabeh. Salam hangat!"'
  //     }
  //   ]
  // }
];

// ===== STATE =====
let cur = 0;
let ps = {};   // placed struct: { slotIndex: cardIndex }
let pc = {};   // placed contoh: { slotIndex: cardIndex }
let checked = false;

// ===== INIT =====
function init() {
  ps = {};
  pc = {};
  checked = false;
  renderTabs();
  renderAll();
}

// ===== TABS =====
function renderTabs() {
  document.getElementById('tabs').innerHTML = modes
    .map((m, i) => `<div class="tab ${i === cur ? 'active' : ''}" onclick="sw(${i})">${m.label}</div>`)
    .join('');
}

function sw(i) {
  cur = i;
  init();
}

// ===== SHUFFLE =====
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ===== RENDER =====
function renderAll() {
  const mode = modes[cur];
  const n = mode.parts.length;
  const si = shuffle(mode.parts.map((_, i) => i));
  const ci = shuffle(mode.parts.map((_, i) => i));

  // Bank kartu struktur
  document.getElementById('bank-s').innerHTML = si
    .map(i => `<div class="card struct" id="sc${i}" draggable="true" data-idx="${i}" data-type="struct">${mode.parts[i].struct}</div>`)
    .join('');

  // Bank kartu conto
  document.getElementById('bank-c').innerHTML = ci
    .map(i => `<div class="card contoh" id="cc${i}" draggable="true" data-idx="${i}" data-type="contoh">${mode.parts[i].contoh}</div>`)
    .join('');

  // Slot urutan
  document.getElementById('slots').innerHTML = Array.from({ length: n }, (_, i) => `
    <div class="slot-row">
      <div class="slot-num">Bagian ${i + 1}</div>
      <div class="slot-top">
        <div class="dz" id="zs${i}"
          ondragover="ov(event, ${i}, 'struct')"
          ondragleave="ol(${i}, 'struct')"
          ondrop="od(event, ${i}, 'struct')">
          <span class="ph" id="phs${i}">struktur...</span>
        </div>
        <div class="dz" id="zc${i}"
          ondragover="ov(event, ${i}, 'contoh')"
          ondragleave="ol(${i}, 'contoh')"
          ondrop="od(event, ${i}, 'contoh')">
          <span class="ph" id="phc${i}">conto ukara...</span>
        </div>
      </div>
      <div class="fb" id="fb${i}"></div>
    </div>
  `).join('');

  // Reset result
  const r = document.getElementById('result');
  r.className = 'result';
  r.innerHTML = '';

  attachDrag();
}

// ===== DRAG EVENTS =====
function attachDrag() {
  document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('dragstart', e => {
      e.dataTransfer.setData('idx', card.dataset.idx);
      e.dataTransfer.setData('type', card.dataset.type);
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
  });
}

function ov(e, slot, type) {
  e.preventDefault();
  document.getElementById('z' + type[0] + slot).classList.add('over-' + type[0]);
}

function ol(slot, type) {
  document.getElementById('z' + type[0] + slot).classList.remove('over-' + type[0]);
}

function od(e, slot, type) {
  e.preventDefault();
  if (checked) return;

  const idx = parseInt(e.dataTransfer.getData('idx'));
  const dragType = e.dataTransfer.getData('type');
  if (dragType !== type) return;

  const placed = type === 'struct' ? ps : pc;
  const pfx = type === 'struct' ? 'sc' : 'cc';
  const phPfx = type === 'struct' ? 'phs' : 'phc';
  const zid = 'z' + type[0] + slot;
  const zone = document.getElementById(zid);

  zone.classList.remove('over-' + type[0]);

  // Kosongake slot yen wis ana kartu
  if (placed[slot] !== undefined) {
    const old = document.getElementById(pfx + placed[slot]);
    if (old) old.style.display = '';
    delete placed[slot];
  }

  // Ambil saka slot liyane yen kartu wis ditaruh ing slot lain
  Object.entries(placed).forEach(([s, ci]) => {
    if (ci === idx && parseInt(s) !== slot) {
      const z = document.getElementById('z' + type[0] + s);
      const inn = z.querySelector('.placed');
      if (inn) z.removeChild(inn);
      document.getElementById(phPfx + s).style.display = '';
      delete placed[parseInt(s)];
    }
  });

  // Taruh kartu ing slot
  placed[slot] = idx;
  const src = document.getElementById(pfx + idx);
  if (src) src.style.display = 'none';
  document.getElementById(phPfx + slot).style.display = 'none';

  // Gawe elemen kartu ing zona
  const inn = document.createElement('div');
  inn.className = 'card ' + (type === 'struct' ? 'struct' : 'contoh') + ' placed';
  inn.style.cursor = 'default';
  inn.textContent = type === 'struct'
    ? modes[cur].parts[idx].struct
    : modes[cur].parts[idx].contoh;

  // Klik kartu kanggo ngbalekake menyang bank
  inn.onclick = () => {
    if (checked) return;
    delete placed[slot];
    zone.removeChild(inn);
    if (src) src.style.display = '';
    document.getElementById(phPfx + slot).style.display = '';
    zone.classList.remove('correct', 'wrong');
    document.getElementById('fb' + slot).innerHTML = '';
  };

  zone.appendChild(inn);
}

// ===== CEK JAWABAN =====
function check() {
  if (checked) return;
  checked = true;

  const mode = modes[cur];
  let correct = 0;

  mode.parts.forEach((_, i) => {
    const sOk = ps[i] === i;
    const cOk = pc[i] === i;
    const sFill = ps[i] !== undefined;
    const cFill = pc[i] !== undefined;

    const zs = document.getElementById('zs' + i);
    const zc = document.getElementById('zc' + i);
    const fb = document.getElementById('fb' + i);

    if (sOk && cOk) {
      correct++;
      zs.classList.add('correct');
      zc.classList.add('correct');
      fb.className = 'fb ok';
      fb.textContent = 'Bener kabeh!';
    } else {
      if (!sFill || !sOk) zs.classList.add('wrong');
      if (!cFill || !cOk) zc.classList.add('wrong');
      fb.className = 'fb err';
      if (!sFill && !cFill) {
        fb.textContent = 'Isih kosong kabeh';
      } else if (!sOk && !cOk) {
        fb.textContent = 'Kalih-kalihipun durung bener — ' + mode.parts[i].struct;
      } else if (!sOk) {
        fb.textContent = 'Strukturipun durung bener — ' + mode.parts[i].struct;
      } else {
        fb.textContent = 'Contonipun durung bener';
      }
    }
  });

  const total = mode.parts.length;
  const pct = Math.round((correct / total) * 100);
  let msg;
  if (pct === 100) msg = 'Apik banget! Kowe mangerteni kabeh struktur pidato!';
  else if (pct >= 70) msg = 'Lumayan apik! Coba maneh bagian sing isih salah.';
  else msg = 'Latihan maneh yuk! Waca contone dhisik banjur coba maneh.';

  const r = document.getElementById('result');
  r.className = 'result show';
  r.innerHTML = `
    <div class="result__score">${correct}/${total}
      <span class="result__pct">(${pct}%)</span>
    </div>
    <div class="result__msg">${msg}</div>
  `;
}

// ===== ULANGI =====
function reset() {
  init();
}

// ===== START =====
init();
