/* JA Vidros e Espelhos — interações (sem dependências, sem backend) */
(function () {
  'use strict';
  var WA = '5554996242407';
  function wa(text) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); }

  /* Links de WhatsApp com mensagem pronta */
  document.querySelectorAll('.js-wa').forEach(function (a) {
    var m = a.getAttribute('data-msg');
    var text = !m || m === 'orcamento'
      ? 'Olá! Vim pelo site e gostaria de fazer um orçamento.'
      : 'Olá! Vim pelo site e gostaria de um orçamento de ' + m + '.';
    a.href = wa(text);
  });

  /* Menu no celular */
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.getElementById('nav-menu');
  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    toggle.querySelector('.sr').textContent = open ? 'Fechar menu' : 'Abrir menu';
  }
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });

  /* Orçamento rápido -> WhatsApp */
  var form = document.getElementById('orc-form');
  var err = document.getElementById('orc-error');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nome = form.nome.value.trim();
    if (!nome) { err.textContent = 'Informe seu nome para montar o pedido.'; form.nome.focus(); return; }
    err.textContent = '';
    var lines = [
      'Olá! Vim pelo site e gostaria de um orçamento.',
      '',
      'Nome: ' + nome,
      'Serviço: ' + form.querySelector('input[name="tipo"]:checked').value
    ];
    var l = form.largura.value.trim(), h = form.altura.value.trim();
    if (l || h) lines.push('Medidas aproximadas: ' + (l || '?') + ' x ' + (h || '?'));
    var b = form.bairro.value.trim(); if (b) lines.push('Bairro: ' + b);
    var o = form.obs.value.trim(); if (o) lines.push('Detalhes: ' + o);
    window.open(wa(lines.join('\n')), '_blank', 'noopener');
  });

  /* Aberto ou fechado agora (America/Sao_Paulo) */
  var WEEK = [[480, 720], [810, 1065]];
  var HOURS = { 0: [], 1: WEEK, 2: WEEK, 3: WEEK, 4: WEEK, 5: WEEK, 6: [[480, 720]] };
  var NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function now() {
    var o = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { day: { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday], mins: (+o.hour % 24) * 60 + (+o.minute), year: o.year };
  }
  function hhmm(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function update() {
    var n = now(), el = document.getElementById('open-status'), t = el.querySelector('.status__text');
    document.querySelectorAll('.hours tr').forEach(function (tr) {
      tr.classList.toggle('is-today', tr.getAttribute('data-days').split(',').indexOf(String(n.day)) !== -1);
    });
    var today = HOURS[n.day];
    for (var i = 0; i < today.length; i++) {
      if (n.mins >= today[i][0] && n.mins < today[i][1]) { el.className = 'status is-open'; t.textContent = 'Aberto agora · até ' + hhmm(today[i][1]); return; }
    }
    el.className = 'status is-closed';
    for (var j = 0; j < today.length; j++) {
      if (n.mins < today[j][0]) { t.textContent = 'Fechado agora · abre hoje às ' + hhmm(today[j][0]); return; }
    }
    for (var d = 1; d <= 7; d++) {
      var k = (n.day + d) % 7;
      if (HOURS[k].length) {
        var when = d === 1 ? 'amanhã' : (k === 6 ? 'no sábado' : 'na ' + NAMES[k]);
        t.textContent = 'Fechado agora · abre ' + when + ' às ' + hhmm(HOURS[k][0][0]); return;
      }
    }
  }
  update(); setInterval(update, 60000);
  document.getElementById('year').textContent = now().year;
})();
