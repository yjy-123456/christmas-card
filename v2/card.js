const cover = document.querySelector('.cover');
const openButton = document.querySelector('#open');
const letter = document.querySelector('#letter');
const heading = document.querySelector('#greeting');
const notice = document.querySelector('#notice');

openButton.addEventListener('click', () => {
  document.body.classList.add('reading');
  openButton.setAttribute('aria-expanded', 'true');
  letter.inert = false;
  letter.removeAttribute('aria-hidden');
  heading.focus();
  cover.inert = true;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cover.hidden = true;
  } else {
    window.setTimeout(() => { cover.hidden = true; }, 800);
  }
}, { once: true });

document.querySelector('#copy').addEventListener('click', async () => {
  const local = location.protocol === 'file:' ||
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  try {
    await navigator.clipboard.writeText(location.href);
    notice.textContent = local ? '本机地址已复制。发布后即可分享给亲友。' : '贺卡链接已复制。';
  } catch {
    notice.textContent = local
      ? '请从地址栏手动复制。本机地址仅可在这台设备预览。'
      : '请从浏览器地址栏手动复制贺卡链接。';
  }
});

