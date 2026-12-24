(() => {
  const controls=document.querySelector('.project-filters'),cards=[...document.querySelectorAll('[data-project-kind]')],count=document.querySelector('.project-count');
  if(!controls||!cards.length)return;
  controls.hidden=false;
  controls.addEventListener('click',e=>{
    const button=e.target.closest('button[data-project-filter]');if(!button)return;
    const kind=button.dataset.projectFilter;
    controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    let visible=0;
    cards.forEach(card=>{const show=kind==='all'||card.dataset.projectKind===kind;card.hidden=!show;if(show){visible++;card.classList.remove("motion-waiting");if(!matchMedia("(prefers-reduced-motion: reduce)").matches)card.animate([{opacity:.5,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],{duration:280,delay:Math.min(visible*25,100),easing:"cubic-bezier(.18,.75,.3,1)"});}});
    count.textContent=kind==='all'?'':visible+' '+(visible===1?'project':'projects');
  });
})();
