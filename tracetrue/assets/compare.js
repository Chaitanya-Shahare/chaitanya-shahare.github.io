// Before/after slider. Without JavaScript the page still shows half photo, half stencil.
for (const box of document.querySelectorAll('.compare')) {
  const range = box.querySelector('input');
  range.addEventListener('input', () => {
    box.style.setProperty('--cut', `${range.value}%`);
    range.setAttribute('aria-valuetext', `${range.value}% photo`);
  });
}
