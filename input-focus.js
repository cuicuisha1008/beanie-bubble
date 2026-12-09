/* Programmatic dialog focus should not draw a keyboard ring after a pointer click. */
(()=>{
 const root=document.documentElement;
 root.dataset.focusInput='pointer';
 document.addEventListener('pointerdown',()=>{root.dataset.focusInput='pointer';},true);
 document.addEventListener('keydown',e=>{
  if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&['Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))root.dataset.focusInput='keyboard';
 },true);
})();
