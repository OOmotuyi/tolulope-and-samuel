(function () {
  'use strict';
  const core = window.SeatingCore;
  const $ = id => document.getElementById(id);
  const input = $('guest-name');
  let current;
  function renderChart() {
    $('chart').replaceChildren(); $('table-nav').replaceChildren();
    for (const table of current.tables) {
      const article = document.createElement('article'); article.className = 'table-card'; article.id = 'table-' + table.number;
      const h = document.createElement('h3'); h.textContent = 'Table ' + table.number; article.append(h);
      const ul = document.createElement('ul');
      for (const party of table.parties) { const li = document.createElement('li'); li.textContent = party.name; ul.append(li); }
      article.append(ul); $('chart').append(article);
      const a = document.createElement('a'); a.href = '#table-' + table.number; a.textContent = table.number; a.setAttribute('aria-label', 'Go to Table ' + table.number); $('table-nav').append(a);
    }
  }
  function showChart() { $('chart-section').hidden = false; $('browse').setAttribute('aria-expanded', 'true'); $('browse').textContent = 'Hide the seating chart ↑'; }
  function renderResults() {
    const results = $('results'); results.replaceChildren();
    if (!current || core.normalize(input.value).length < 2) return;
    const matches = core.search(current, input.value);
    const message = document.createElement('p'); message.className = 'result-message';
    if (!matches.length) { message.textContent = 'We couldn’t find that name. Try your family’s surname, or ask an usher to help you find your seat.'; results.append(message); return; }
    const duplicates = new Set(matches.map(p => core.normalize(p.name))).size < matches.length;
    if (duplicates) { message.classList.add('warning'); message.textContent = 'This family has seats at more than one table. Please ask an usher which group you’re in.'; results.append(message); }
    else if (matches.length > 1) { message.textContent = 'Find your booking below or type more letters to narrow the list.'; results.append(message); }
    else if (matches[0].possible) { message.classList.add('warning'); message.textContent = 'Possible match — please confirm the name below, or ask an usher.'; results.append(message); }
    for (const match of matches.slice(0, 30)) {
      const article = document.createElement('article'); article.className = 'result-card';
      const detail = document.createElement('div'), heading = document.createElement('h2'), caption = document.createElement('p'), link = document.createElement('a');
      heading.textContent = match.name;
      if (!match.possible) {
        article.classList.add('keepsake-seat');
        const hello = document.createElement('span');
        hello.className = 'salutation';
        hello.textContent = 'Welcome,';
        detail.append(hello);
      }
      caption.textContent = (match.possible ? 'Possible match · ' : '') + (match.size > 1 ? 'Family / party booking · ' + match.size + ' guests' : 'A seat saved for you');
      link.className = 'result-link'; link.href = '#table-' + match.table; link.textContent = 'See everyone at this table'; link.addEventListener('click', showChart);
      detail.append(heading, caption, link);
      const badge = document.createElement('div'); badge.className = 'table-badge'; badge.setAttribute('aria-label', 'Table ' + match.table);
      const label = document.createElement('span'); label.textContent = 'TABLE'; const number = document.createElement('strong'); number.textContent = match.table; badge.append(label, number);
      article.append(detail, badge); results.append(article);
    }
  }
  try {
    current = core.validate(window.SEATING_SNAPSHOT);
    renderChart();
  } catch (_) {
    const error = document.createElement('p'); error.className = 'result-message';
    error.textContent = 'Unable to load seating. Please ask an usher for your table.';
    $('results').append(error); input.disabled = true;
  }
  const compact = () => window.matchMedia('(max-width: 950px), (pointer: coarse)')?.matches;
  $('search-form').addEventListener('submit', event => {
    event.preventDefault();
    clearTimeout(searchTimer);
    if (core.normalize(input.value).length < 2) {
      $('results').textContent = 'Enter at least two letters to search.';
      input.focus();
      return;
    }
    renderResults();
    const cards = $('results').children;
    if (cards.length === 1 && cards[0].className.includes('result-card')) {
      cards[0].classList.add('reveal');
    }
    if (compact()) {
      input.blur();
      $('results').focus({preventScroll:true});
      $('results').scrollIntoView({block:'start'});
    }
  });
  let searchTimer; input.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(renderResults, 120); });
  $('browse').addEventListener('click', () => { if ($('chart-section').hidden) {
      showChart();
      if (compact() && !/^#table-/.test(location.hash)) $('chart-section').scrollIntoView({block:'start'});
    } else { $('chart-section').hidden = true; $('browse').setAttribute('aria-expanded', 'false'); $('browse').textContent = 'View the seating chart ↓'; } });
  $('print').addEventListener('click', () => { showChart(); window.print(); });
})();

(() => {
  const tabs = [...document.querySelectorAll('.event-tabs [role="tab"]')];
  function renderTab() {
    if (location.hash === '#party') {
      location.replace('wedding-party.html');
      return;
    }
    const welcome = ['', '#home'].includes(location.hash) || location.hash === '#welcome-links';
    const destination = location.hash.slice(1);
    const section = ['service','reception'].includes(destination);
    const program = section || location.hash === "#program"  || (location.hash === "#event-tabs" && !document.getElementById("program-panel").hidden);
    const panel = document.getElementById('program-panel');
    panel.setAttribute('data-page',section ? destination : 'cover');
    const invitation = document.getElementById('invitation');
    const leavingWelcome = !invitation.hidden && !welcome;
    invitation.hidden = !welcome;
    document.getElementById('site-header').hidden = welcome;
    document.getElementById('site-footer').hidden = welcome;
    document.getElementById('event-tabs').hidden = welcome;
    document.getElementById('skip-details').href = welcome ? '#welcome-links' : '#event-tabs';
    tabs.forEach((tab, index) => {
      const active = !welcome && index === (program ? 0 : 1);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
    if (leavingWelcome) {
      window.scrollTo({top:0,behavior:'instant'});
      tabs[program ? 0 : 1].focus({preventScroll:true});
    }
    if (section) {
      const target = document.getElementById(destination);
      target.focus({preventScroll:true});
      target.closest('.book-reader').scrollIntoView({block:'start',behavior:'instant'});
    } else if (['home','seating','program'].includes(destination)) {
      window.scrollTo({top:0,behavior:'instant'});
    }
    const key = welcome ? 'home' : program ? (destination === 'reception' ? 'reception' : 'service') : 'seating';
    document.querySelectorAll('.dock a').forEach(link => {
      if (link.hash === '#' + key) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (/^#table-\d+$/.test(location.hash)) {
      if (document.getElementById('chart-section').hidden) document.getElementById('browse').click();
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }
  function selectTab(index) {
    location.hash = index ? '#seating' : '#program';
    renderTab();
    window.scrollTo({top:0,behavior:'instant'});
    tabs[index].focus({preventScroll:true});
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', event => {
      const target = {ArrowLeft:1-index, ArrowRight:1-index, Home:0, End:1}[event.key];
      if (typeof target !== 'number') return;
      event.preventDefault();
      selectTab(target);
    });
  });
  document.querySelector('.seat-link').addEventListener('click', event => {
    event.preventDefault();
    selectTab(1);
    document.getElementById('guest-name').focus();
  });
  document.querySelectorAll('.dock a').forEach(link => link.addEventListener('click', event => {
    if (link.hash === location.hash) { event.preventDefault(); renderTab(); }
  }));
  window.addEventListener('hashchange', renderTab);
  renderTab();
})();

document.querySelectorAll('.program-jump button').forEach(button => {
  button.addEventListener('click', () => {
    if (location.hash !== '#' + button.dataset.jump) {
      location.hash = button.dataset.jump;
      return;
    }
    const section = document.getElementById(button.dataset.jump);
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
  });
});

// A guest's place marker stays local to the open page.
let markedEvent;
document.querySelectorAll('.order > li').forEach(row => {
  const control = document.createElement('button');
  control.type = 'button';
  control.setAttribute('aria-pressed','false');
  control.append(row.firstElementChild);
  row.append(control);
  control.addEventListener('click', () => {
    const selected = markedEvent !== control;
    markedEvent?.setAttribute('aria-pressed','false');
    markedEvent = selected ? control : null;
    control.setAttribute('aria-pressed', String(selected));
  });
});
