/** Letras gigantes: preenchem a largura e esticam na vertical até a altura pedida em --alvo (fração da tela). */
export function letrasGigantes(raiz) {
  const els = [...raiz.querySelectorAll('[data-letras]')];
  els.forEach(el => { el.innerHTML = [...el.textContent].map((c, i) => c === ' ' ? '<i class="esp"></i>' : `<i style="--i:${i}"><b>${c}</b></i>`).join(''); });
  const ajustar = () => els.forEach(el => {
    const caixa = el.parentElement, cs = getComputedStyle(el), larg = caixa.clientWidth * (parseFloat(cs.getPropertyValue('--larg')) || .96), alvo = innerHeight * (parseFloat(cs.getPropertyValue('--alvo')) || .4);
    el.style.fontSize = '100px'; const w = el.offsetWidth; if (!w) return; const fs = Math.min(100 * larg / w, alvo / .62);
    el.style.fontSize = fs + 'px'; el.style.setProperty('--sy', Math.min(2.5, Math.max(1, alvo / (fs * .74))).toFixed(3));
  });
  document.fonts.ready.then(ajustar); addEventListener('resize', ajustar); ajustar(); return ajustar;
}
