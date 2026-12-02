(() => {
  const profiles = [...document.querySelectorAll('.profile')];
  const choices = [...document.querySelectorAll('.maplinks a')];
  function show(id) {
    const chosen = profiles.find(el => el.id === id);
    if (!chosen) return;
    profiles.forEach(el => { el.hidden = el !== chosen; });
    choices.forEach(link => {
      const active = link.hash === '#' + id;
      link.classList.toggle('sel',active);
      if(active) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
  }
  function resolveLocation() {
    const id = location.hash.slice(1);
    if (!id || profiles.some(el => el.id === id)) show(id || profiles[0].id);
    const target = document.getElementById(id);
    if (target instanceof HTMLDetailsElement) target.open = true;
  }
  document.documentElement.classList.add('has-selection');
  show(profiles[0].id);
  resolveLocation();
  choices.forEach(link => link.addEventListener('click', event => {
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const id = link.hash.slice(1);
    if(location.hash !== link.hash) history.pushState(null,'',link.hash);
    show(id);
    const profile=document.getElementById(id);
    profile.focus({preventScroll:true});
    if (matchMedia('(max-width:680px)').matches) profile.scrollIntoView({block:'start'});
  }));
  document.querySelectorAll('.edges a').forEach(link => link.addEventListener('click',()=>{
    const target=document.getElementById(link.getAttribute('href').slice(1));
    if(target)target.open=true;
  }));
  window.addEventListener('hashchange',resolveLocation);
  window.addEventListener('popstate',resolveLocation);
})();
