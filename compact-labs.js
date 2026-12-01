/* Permanent compact layout for Color Lab and Shape Lab. */
(() => {
  const root = document.documentElement;
  root.classList.add('compact-labs');
  function sync() { root.classList.add('compact-labs'); }
  window.LabDensity = { get enabled(){return true}, sync };
})();
