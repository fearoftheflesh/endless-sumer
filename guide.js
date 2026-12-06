const choices = Array.from(document.querySelectorAll('.pick'));
const panels = Array.from(document.querySelectorAll('.route-card'));
function showRoute(name) {
  const selected = panels.find((panel) => panel.id === name) || panels[0];
  for (const panel of panels) panel.hidden = panel !== selected;
  for (const link of choices) {
    if (link.hash === '#' + selected.id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
function readRoute() {
  const name = location.hash.slice(1);
  if (panels.some((panel) => panel.id === name)) showRoute(name);
}
showRoute(location.hash.slice(1));
for (const link of choices)
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const name = link.hash.slice(1);
    showRoute(name);
    history.replaceState(null, '', link.hash);
  });
addEventListener('hashchange', readRoute);

function openLinkedGuide() {
  const target = document.getElementById(location.hash.slice(1));
  const fold = target?.closest('.guide-fold');
  if (fold) {
    fold.open = true;
    target.scrollIntoView();
  }
}
for (const link of document.querySelectorAll('nav a')) {
  link.addEventListener('click', () => {
    const target = document.querySelector(link.hash);
    if (target?.matches('.guide-fold')) target.open = true;
  });
}
addEventListener('hashchange', openLinkedGuide);
openLinkedGuide();
