document.querySelectorAll('.fold-menu').forEach(menu => {
  menu.addEventListener('click', event => { if (event.target.closest('a')) menu.open=false; });
  document.addEventListener('keydown', event => {
    if (event.key==='Escape' && menu.open) {menu.open=false;menu.querySelector('summary').focus();}
  });
  document.addEventListener('click',event=>{if(menu.open && !menu.contains(event.target)) menu.open=false;});
});
;(() => {
  const small=window.matchMedia('(max-width:580px)');
  const chapters=[...document.querySelectorAll('section.chapter')];
  const panels=new Map();
  chapters.forEach(chapter=>{
    const lesson=chapter.querySelector('.lesson');
    if (!lesson) return;
    const panel=document.createElement('details');
    panel.className='reader-panel';
    const summary=document.createElement('summary');
    summary.innerHTML='<span class="closed-label">Ver el paso a paso</span><span class="open-label">Cerrar el paso a paso</span>';
    lesson.replaceWith(panel);panel.append(summary,lesson);panels.set(chapter.id,panel);
  });
  function openTarget() {
    const name=location.hash.slice(1);
    const panel=panels.get(name);
    if (small.matches && panel) panel.open=true;
  }
  function adapt() {
    panels.forEach((panel,id)=>{panel.open=!small.matches || id==='pedidos';});
    openTarget();
    const costs=document.querySelector('#escala details.sim-inputs');
    if (costs) costs.open=!small.matches;
  }
  small.addEventListener('change',adapt);
  window.addEventListener('hashchange',openTarget);
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if (!a || !small.matches) return;
    const panel=panels.get(a.hash.slice(1));if(panel) panel.open=true;
  });
  window.addEventListener('beforeprint',()=>panels.forEach(p=>{p.open=true;}));
  window.addEventListener('afterprint',adapt);
  adapt();
})();
