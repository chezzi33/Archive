/* Shared, device-local lab layout preference. */
(() => {
  const key = 'nerinchive:compact-labs';
  let compact = true;
  try { const saved = localStorage.getItem(key); if(saved !== null) compact = saved === 'true'; } catch {}
  const root = document.documentElement;
  function sync(scope=document) {
    for(const button of scope.querySelectorAll('[data-compact-toggle]')) {
      button.setAttribute('aria-pressed', String(compact));
      button.textContent = 'Compact mode: ' + (compact ? 'On' : 'Off');
    }
    for(const input of scope.querySelectorAll('[data-compact-setting]')) input.checked = compact;
  }
  function apply(value, save=true) {
    compact = Boolean(value); root.classList.toggle('compact-labs', compact);
    if(save) { try { localStorage.setItem(key, String(compact)); } catch {} }
    sync();
    for(const lesson of document.querySelectorAll('.cl-lesson')) lesson.open = !compact;
    requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  window.LabDensity = { get enabled(){return compact}, sync, set: apply };
  root.classList.toggle('compact-labs', compact);
  document.addEventListener('click', e=>{if(e.target.closest('[data-compact-toggle]')) apply(!compact);});
  document.addEventListener('change', e=>{if(e.target.matches('[data-compact-setting]')) apply(e.target.checked);});
  window.addEventListener('storage', e=>{if(e.key===key)apply(e.newValue===null||e.newValue==='true',false);});
})();
