const map = document.getElementById('map');
const fromSelect = document.getElementById('from');
const toSelect = document.getElementById('to');
const routeBtn = document.getElementById('routeBtn');
const directionsList = document.getElementById('directionsList');

const nodes = {
  kiosk: { x: 90, y: 320, label: 'Main Kiosk (Lobby)', type: 'poi' },
  lobbyHub: { x: 170, y: 320, label: 'Lobby Junction', type: 'hall' },
  imaging: { x: 315, y: 190, label: 'Radiology / Imaging', type: 'poi' },
  lab: { x: 320, y: 470, label: 'Laboratory Services', type: 'poi' },
  pharmacy: { x: 500, y: 120, label: 'Outpatient Pharmacy', type: 'poi' },
  surgery: { x: 495, y: 320, label: 'Surgery Waiting', type: 'poi' },
  emergency: { x: 500, y: 530, label: 'Emergency Department', type: 'poi' },
  elevator: { x: 660, y: 320, label: 'Elevator Bank A', type: 'poi' },
  cardiology: { x: 820, y: 180, label: 'Cardiology Clinic', type: 'poi' },
  icu: { x: 830, y: 460, label: 'ICU Family Area', type: 'poi' },
};

const edges = [
  ['kiosk', 'lobbyHub'],
  ['lobbyHub', 'imaging'],
  ['lobbyHub', 'lab'],
  ['lobbyHub', 'surgery'],
  ['imaging', 'pharmacy'],
  ['surgery', 'pharmacy'],
  ['surgery', 'emergency'],
  ['surgery', 'elevator'],
  ['elevator', 'cardiology'],
  ['elevator', 'icu'],
  ['cardiology', 'icu'],
];

const poiIds = Object.keys(nodes).filter((id) => nodes[id].type === 'poi');
for (const id of poiIds) {
  const optionFrom = new Option(nodes[id].label, id);
  const optionTo = new Option(nodes[id].label, id);
  fromSelect.add(optionFrom);
  toSelect.add(optionTo);
}

fromSelect.value = 'kiosk';
toSelect.value = 'cardiology';

function drawFloor() {
  map.innerHTML = '';

  addRect(30, 70, 940, 510, '#fbfcff', '#d4e0f2', 18);
  addRect(70, 275, 860, 90, '#edf3ff', '#cfdbef', 10);
  addRect(250, 140, 110, 110, '#f4f8ff', '#d3deee', 8);
  addRect(250, 415, 110, 110, '#f4f8ff', '#d3deee', 8);
  addRect(440, 70, 120, 100, '#f4f8ff', '#d3deee', 8);
  addRect(440, 270, 120, 100, '#f4f8ff', '#d3deee', 8);
  addRect(440, 470, 120, 100, '#f4f8ff', '#d3deee', 8);
  addRect(765, 120, 130, 120, '#f4f8ff', '#d3deee', 8);
  addRect(765, 400, 130, 120, '#f4f8ff', '#d3deee', 8);

  addLabel(460, 102, 'PHARMACY');
  addLabel(262, 172, 'IMAGING');
  addLabel(448, 303, 'SURGERY');
  addLabel(262, 448, 'LAB');
  addLabel(448, 504, 'EMERGENCY');
  addLabel(772, 152, 'CARDIOLOGY');
  addLabel(810, 432, 'ICU');

  for (const [from, to] of edges) {
    const a = nodes[from];
    const b = nodes[to];
    addLine(a.x, a.y, b.x, b.y, '#b8c7df', 7, 0.5);
  }
}

function renderRoute(route) {
  drawFloor();

  if (!route?.length) {
    directionsList.innerHTML = '<li>No route found.</li>';
    return;
  }

  for (let i = 0; i < route.length - 1; i++) {
    const a = nodes[route[i]];
    const b = nodes[route[i + 1]];
    addLine(a.x, a.y, b.x, b.y, 'var(--route)', 8, 1);
  }

  Object.entries(nodes).forEach(([id, node]) => {
    const inRoute = route.includes(id);
    const isStart = id === route[0];
    const isEnd = id === route.at(-1);
    const color = isStart ? 'var(--success)' : isEnd ? 'var(--danger)' : node.type === 'hall' ? '#7d8ca6' : '#264973';

    addCircle(node.x, node.y, inRoute ? 9 : 7, color);

    if (node.type === 'poi' || isStart || isEnd) {
      addText(node.x + 10, node.y - 12, node.label, isStart || isEnd ? '#0f2b57' : '#3e5474', isStart || isEnd ? 13 : 11);
    }
  });

  directionsList.innerHTML = '';
  const instructions = buildInstructions(route);
  instructions.forEach((step) => {
    const li = document.createElement('li');
    li.textContent = step;
    directionsList.appendChild(li);
  });
}

function shortestPath(start, end) {
  const queue = [[start]];
  const seen = new Set([start]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path.at(-1);
    if (current === end) return path;

    const neighbors = edges
      .filter(([a, b]) => a === current || b === current)
      .map(([a, b]) => (a === current ? b : a));

    for (const n of neighbors) {
      if (!seen.has(n)) {
        seen.add(n);
        queue.push([...path, n]);
      }
    }
  }

  return null;
}

function buildInstructions(route) {
  const instructions = [`Start at ${nodes[route[0]].label}.`];

  for (let i = 1; i < route.length; i++) {
    const prev = nodes[route[i - 1]];
    const current = nodes[route[i]];
    const dx = current.x - prev.x;
    const dy = current.y - prev.y;
    const direction =
      Math.abs(dx) > Math.abs(dy)
        ? dx > 0
          ? 'Continue east'
          : 'Continue west'
        : dy > 0
          ? 'Proceed south'
          : 'Proceed north';

    instructions.push(`${direction} to ${current.label}.`);
  }

  instructions.push(`You have arrived at ${nodes[route.at(-1)].label}.`);
  return instructions;
}

function addRect(x, y, width, height, fill, stroke, radius = 0) {
  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', x);
  rect.setAttribute('y', y);
  rect.setAttribute('width', width);
  rect.setAttribute('height', height);
  rect.setAttribute('fill', fill);
  rect.setAttribute('stroke', stroke);
  rect.setAttribute('rx', radius);
  map.appendChild(rect);
}

function addLine(x1, y1, x2, y2, stroke, width, opacity = 1) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1);
  line.setAttribute('y1', y1);
  line.setAttribute('x2', x2);
  line.setAttribute('y2', y2);
  line.setAttribute('stroke', stroke);
  line.setAttribute('stroke-width', width);
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('opacity', opacity);
  map.appendChild(line);
}

function addCircle(cx, cy, r, fill) {
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('cx', cx);
  circle.setAttribute('cy', cy);
  circle.setAttribute('r', r);
  circle.setAttribute('fill', fill);
  map.appendChild(circle);
}

function addText(x, y, text, fill, size = 12) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  el.setAttribute('x', x);
  el.setAttribute('y', y);
  el.setAttribute('fill', fill);
  el.setAttribute('font-size', size);
  el.setAttribute('font-family', 'Inter, sans-serif');
  el.textContent = text;
  map.appendChild(el);
}

function addLabel(x, y, text) {
  addText(x, y, text, '#62789a', 11);
}

routeBtn.addEventListener('click', () => {
  renderRoute(shortestPath(fromSelect.value, toSelect.value));
});

renderRoute(shortestPath(fromSelect.value, toSelect.value));
