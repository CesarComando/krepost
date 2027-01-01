for (const range of document.querySelectorAll('.slide input')) {
  const update = () => range.parentElement.style.setProperty('--pos',range.value+'%');
  range.addEventListener('input',update);
  window.addEventListener('pageshow',update);
  update();
}
