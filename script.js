// Philippine Popular Culture portfolio scripts
document.documentElement.classList.add('js');

// Safe storage helpers (private browsing can block storage)
const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
};

// 1. Theme toggle (dark by default)
const root = document.documentElement;
const savedTheme = store.get('theme');
if (savedTheme) root.dataset.theme = savedTheme;
document.getElementById('themeBtn').addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  store.set('theme', next);
});

// 2. Mobile menu
const menuBtn = document.getElementById('menuBtn');
const links = document.getElementById('links');
menuBtn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
links.addEventListener('click', e => {
  if (e.target.tagName === 'A') { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }
});

// 3. Reading progress bar
const bar = document.getElementById('progress');
function updateProgress(){
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
}
addEventListener('scroll', updateProgress, {passive:true});
updateProgress();

// 4. Highlight the current section in the nav
const navLinks = [...links.querySelectorAll('a')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, {rootMargin:'-45% 0px -50% 0px'});
  sections.forEach(s => io.observe(s));
}

// 5. Tabs (cartoons, Marxist/Functionalist)
document.querySelectorAll('[data-tabs]').forEach(group => {
  const tabs = [...group.querySelectorAll('[role=tab]')];
  const panels = [...group.querySelectorAll('[role=tabpanel]')];
  function select(i){
    tabs.forEach((t,j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    panels.forEach((p,j) => p.hidden = j !== i);
  }
  tabs.forEach((t,i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        select(n); tabs[n].focus();
      }
    });
  });
  panels.forEach((p,j) => { p._show = () => select(j); });
  select(0);
});

// 6. Edit mode: open index.html?edit or press E.
//    Outlines every element marked data-edit and lists them in a panel so you can jump to each one.
//    Visitors never see this unless they turn it on.
const editOn = () => root.classList.contains('edit-on');
let panel = null;
function buildPanel(){
  const items = [...document.querySelectorAll('[data-edit]')];
  panel = document.createElement('aside');
  panel.id = 'editPanel';
  panel.setAttribute('aria-label', 'Items to edit');
  panel.innerHTML = '<header><span>' + items.length + ' things to edit</span><button type="button">Close</button></header><ol></ol>';
  const list = panel.querySelector('ol');
  items.forEach(el => {
    const [type, ...rest] = el.dataset.edit.split(':');
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<b></b> <span></span>';
    b.querySelector('b').textContent = rest.length ? type : 'EDIT';
    b.querySelector('span').textContent = (rest.length ? rest.join(':') : type).trim();
    b.addEventListener('click', () => {
      const tabPanel = el.closest('[role=tabpanel]');
      if (tabPanel && tabPanel._show) tabPanel._show();
      el.scrollIntoView({block:'center', behavior:'smooth'});
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    });
    li.appendChild(b); list.appendChild(li);
  });
  panel.querySelector('header button').addEventListener('click', () => setEdit(false));
  document.body.appendChild(panel);
}
function setEdit(on){
  root.classList.toggle('edit-on', on);
  if (on && !panel) buildPanel();
  if (panel) panel.hidden = !on;
}
if (new URLSearchParams(location.search).has('edit')) setEdit(true);
addEventListener('keydown', e => {
  if ((e.key === 'e' || e.key === 'E') && !e.ctrlKey && !e.metaKey && !e.altKey &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) setEdit(!editOn());
});
