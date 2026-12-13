const openButton = document.querySelector('#open');
const closeButton = document.querySelector('#close');
const reader = document.querySelector('.reader');
const motion = document.querySelector('#motion');
const full = document.querySelector('#fullscreen');
const notice = document.querySelector('#notice');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let timer;

new ResizeObserver(([entry]) => {
  const {width, height} = entry.contentRect;
  entry.target.classList.toggle('long', height > width * 1.55);
}).observe(document.querySelector('#letter'));

function feedback(message) {
  clearTimeout(timer);
  notice.textContent = message;
  timer = setTimeout(() => { notice.textContent = ''; }, 4200);
}

function setReading(reading) {
  document.body.classList.remove('settled');
  document.body.classList.toggle('reading', reading);
  document.body.classList.toggle('returning', !reading);
  openButton.setAttribute('aria-expanded', String(reading));
  openButton.inert = reading;
  reader.hidden = !reading;
  notice.textContent = '';
  window.scrollTo(0, 0);
  const focus = reading ? document.querySelector('#greeting') : openButton;
  focus.focus({preventScroll: true});
}
openButton.addEventListener('click', () => setReading(true));
closeButton.addEventListener('click', () => setReading(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !document.fullscreenElement && !reader.hidden) setReading(false);
});

function label(button, name, alternate) {
  button.setAttribute('aria-label', name);
  button.title = name;
  button.classList.toggle('alternate', alternate);
}
function setMotion(paused) {
  if (paused || document.body.classList.contains('still') || reduced.matches) {
    document.body.classList.add('settled');
  }
  document.body.classList.toggle('still', paused || reduced.matches);
  label(motion, paused ? '继续动画' : '暂停动画', paused);
  window.dispatchEvent(new Event('scenechange'));
}
motion.addEventListener('click', () => setMotion(!motion.classList.contains('alternate')));
reduced.addEventListener('change', () => setMotion(false));
setMotion(false);

function updateScreen() {
  const active = Boolean(document.fullscreenElement);
  label(full, active ? '退出全屏' : '全屏查看', active);
}
if (document.fullscreenEnabled) {
  full.hidden = false;
  updateScreen();
  document.addEventListener('fullscreenchange', updateScreen);
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      feedback('暂时无法切换全屏。');
    }
  });
}

document.querySelector('#copy').addEventListener('click', async () => {
  const local = location.protocol === 'file:' ||
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  try {
    await navigator.clipboard.writeText(location.href);
    feedback(local ? '本机地址已复制，仅可在本机预览。' : '贺卡链接已复制。');
  } catch {
    feedback(local ? '本机预览地址仅限本机使用，请从地址栏手动复制。' : '请从浏览器地址栏手动复制贺卡链接。');
  }
});

