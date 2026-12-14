
// Turn the TV on/off

const tvScreen = document.getElementById('tv-screen-fill');
const tvImage = document.getElementById('tv-screen-image');
const powerBtn = document.getElementById('power button');

let isPoweredOn = false;
let screenIndex = 0;

// TV Show Slides
const screens = [
  'images/Screen 1.jpg',
  'images/Screen 2.jpg',
  'images/Screen 3.jpg',
  'images/Screen 4.jpg',
  'images/Screen 5.jpg',
  'images/Final Screen.jpg',
];

const offGradient = 'url(#paint0_radial_1_2)';

function renderScreen() {
  if (!tvScreen || !tvImage) return;

  if (isPoweredOn) {
    tvImage.setAttribute('href', screens[screenIndex]);
    tvImage.setAttribute('visibility', 'visible');
  } else {
    tvImage.setAttribute('visibility', 'hidden');
    tvScreen.setAttribute('fill', offGradient);
  }
}

// Toggle power when the power button is clicked
powerBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  isPoweredOn = !isPoweredOn;
  if (isPoweredOn) {
    screenIndex = 0;
  }
  renderScreen();
});

// Change the screen when clicking the TV while powered on
tvScreen?.addEventListener('click', () => {
  if (!isPoweredOn) return;
  screenIndex = (screenIndex + 1) % screens.length;
  renderScreen();
});

// Initialize screen state on load
renderScreen();

// Channel Navigation Buttons
const prevBtn = document.getElementById('last channel');
const nextBtn = document.getElementById('next channel');


// Pushing the Buttons 
function pressButtonSubtle(buttonEl) {
  if (!buttonEl) return;

  buttonEl.style.transformBox = 'fill-box';
  buttonEl.style.transformOrigin = 'center';
  buttonEl.style.transition = 'transform 120ms ease-out';
  buttonEl.style.transform = 'translateY(1.25px) scale(0.985)';

  window.clearTimeout(buttonEl._pressTimer);
  buttonEl._pressTimer = window.setTimeout(() => {
    buttonEl.style.transform = 'translateY(0px) scale(1)';
  }, 120);
}

function changeChannel(direction) {
  if (!isPoweredOn) return;
  screenIndex = (screenIndex + direction + screens.length) % screens.length;
  renderScreen();
}

function bindChannelButton(btn, direction) {
  if (!btn) return;

  // Stop the remote drag listener from starting when clicking a channel button
  btn.addEventListener('mousedown', (e) => {
    e.stopPropagation();
  });

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    pressButtonSubtle(btn);
    changeChannel(direction);
  });
}

bindChannelButton(prevBtn, -1);
bindChannelButton(nextBtn, 1);



//Move the remote:

const remote = document.getElementById('remote');
const svg = remote.ownerSVGElement;

let isDragging = false;
let startSvgPt = { x: 0, y: 0 };
let startTranslate = { x: 0, y: 0 };

function getSvgPoint(clientX, clientY) {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  return ctm ? pt.matrixTransform(ctm.inverse()) : pt;
}

function getCurrentTranslate(el) {
  const transformAttr = el.getAttribute('transform') || '';
  const match = transformAttr.match(/translate\(\s*([-\d.]+)[,\s]+([-\d.]+)\s*\)/);
  return match
    ? { x: parseFloat(match[1]), y: parseFloat(match[2]) }
    : { x: 0, y: 0 };
}

remote.style.cursor = 'grab';

remote.addEventListener('mousedown', (e) => {
  e.preventDefault();
  isDragging = true;
  startSvgPt = getSvgPoint(e.clientX, e.clientY);
  startTranslate = getCurrentTranslate(remote);
  remote.style.cursor = 'grabbing';
});

document.addEventListener('mousemove', (e) => {
  if (!isDragging) return;

  const currentSvgPt = getSvgPoint(e.clientX, e.clientY);
  const nextX = startTranslate.x + (currentSvgPt.x - startSvgPt.x);
  const nextY = startTranslate.y + (currentSvgPt.y - startSvgPt.y);

  remote.setAttribute('transform', `translate(${nextX}, ${nextY})`);
});

document.addEventListener('mouseup', () => {
  if (!isDragging) return;
  isDragging = false;
  remote.style.cursor = 'grab';
});

