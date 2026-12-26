/* Bauorbit · Website: Menü, Einblenden, Bildwechsel, Vergrössern, Anfrageformular */
(function(){
  var ZIEL = 'info@serdaryavuz.ch';
  var d = document, alle = function(s){ return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var RUHIG = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var beob = 'IntersectionObserver' in window;
  d.getElementById('jahr').textContent = new Date().getFullYear();

  // Knöpfe wählen das Anliegen im Formular vor
  alle('[data-anliegen]').forEach(function(a){
    a.addEventListener('click', function(){
      var r = d.querySelector('input[name="anliegen"][value^="' + a.dataset.anliegen + '"]');
      if (r) r.checked = true;
    });
  });

  // Menü (Handy)
  var bg = d.querySelector('.bg'), mn = d.getElementById('mn'), zu = mn.querySelector('button');
  function menu(an){
    mn.classList.toggle('offen', an); d.body.classList.toggle('fest', an); bg.setAttribute('aria-expanded', an);
    if (an) setTimeout(function(){ zu.focus(); }, 60);
  }
  bg.addEventListener('click', function(){ menu(true); });
  zu.addEventListener('click', function(){ menu(false); bg.focus(); });
  mn.addEventListener('click', function(e){ if (e.target.tagName === 'A') menu(false); });

  // Kopf-Schatten und leichte Tiefe im Hero
  var hd = d.querySelector('.hd'), stage = d.querySelector('.stage'), laeuft = false;
  function rahmen(){ laeuft = false; hd.classList.toggle('sc', scrollY > 50); if (!RUHIG && scrollY < 1400) stage.style.setProperty('--py', scrollY); }
  addEventListener('scroll', function(){ if (!laeuft){ laeuft = true; requestAnimationFrame(rahmen); } }, {passive:true});
  rahmen();

  // Einblenden
  if (beob && !RUHIG){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -8% 0px', threshold:.08});
    alle('.rv').forEach(function(el){ io.observe(el); });
  } else alle('.rv').forEach(function(el){ el.classList.add('in'); });

  // Menü schliessen, wenn das Fenster breit wird
  addEventListener('resize', function(){ if (innerWidth > 960 && mn.classList.contains('offen')) menu(false); });

  // Bauorbit Mobil: Ansichten wechseln, bis jemand selbst wählt
  var hb = alle('#handy img'), leg = alle('#leg button'), mi = 0, takt = null, selbst = false;
  function zeigeMobil(i){
    mi = i;
    hb.forEach(function(b, k){ b.classList.toggle('an', k === i); if (k === i) b.removeAttribute('aria-hidden'); else b.setAttribute('aria-hidden', 'true'); });
    leg.forEach(function(b, k){ b.setAttribute('aria-pressed', k === i); });
  }
  zeigeMobil(3); // mit der Mängelliste beginnen, nicht mit der fast leeren Projektwahl
  function stopp(){ clearInterval(takt); takt = null; }
  leg.forEach(function(b, k){ b.addEventListener('click', function(){ selbst = true; stopp(); zeigeMobil(k); }); });
  if (beob && !RUHIG) new IntersectionObserver(function(es){
    stopp();
    if (es[es.length - 1].isIntersecting && !selbst) takt = setInterval(function(){ zeigeMobil((mi + 1) % hb.length); }, 2800);
  }, {threshold:.3}).observe(d.getElementById('handy'));

  // Bild vergrössern
  var lb = d.getElementById('lightbox'), lbImg = lb.querySelector('img'), lbX = lb.querySelector('button'), quelle = null;
  function lbZu(){ if (!quelle) return; lb.classList.remove('offen'); d.body.classList.remove('fest'); quelle.focus({preventScroll:true}); quelle = null; }
  alle('[data-lb]').forEach(function(a){
    a.addEventListener('click', function(e){
      e.preventDefault(); quelle = a;
      lbImg.src = a.href; lbImg.alt = a.querySelector('img').alt;
      lb.classList.add('offen'); d.body.classList.add('fest'); lbX.focus();
    });
  });
  lb.addEventListener('click', lbZu);
  d.addEventListener('keydown', function(e){
    if (e.key === 'Escape'){ lbZu(); if (mn.classList.contains('offen')){ menu(false); bg.focus(); } }
    if (e.key === 'Tab'){ // Fokus bleibt im offenen Fenster
      if (quelle){ e.preventDefault(); lbX.focus(); }
      else if (mn.classList.contains('offen')){
        var l = mn.querySelectorAll('button,a'), a = d.activeElement;
        if (e.shiftKey && a === l[0]){ e.preventDefault(); l[l.length - 1].focus(); }
        else if (!e.shiftKey && a === l[l.length - 1]){ e.preventDefault(); l[0].focus(); }
      }
    }
  });

  // Anfrage senden
  var form = document.getElementById('anfrage'), f = form.elements;
  var meldung = document.getElementById('meldung');
  var knopf = form.querySelector('button[type=submit]');
  function zeige(text, art, feld){
    meldung.className = 'meldung ' + art; meldung.innerHTML = text;
    if (feld) feld.focus({preventScroll:true});
    meldung.scrollIntoView({block:'nearest'});
  }
  knopf.disabled = false; // ohne JavaScript gesperrt, sonst stünden die Angaben in der Adresse
  function mailtoLink(d){
    var body = Object.keys(d).map(function(k){ return k + ': ' + d[k]; }).join('\n');
    return 'mailto:' + ZIEL + '?subject=' + encodeURIComponent('Bauorbit-Anfrage: ' + d.Anliegen) + '&body=' + encodeURIComponent(body);
  }
  form.addEventListener('submit', function(ev){
    ev.preventDefault();
    if (f._honey.value) return;
    var name = f.name.value.trim(), email = f.email.value.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { zeige('Bitte Name und eine gültige E-Mail-Adresse angeben.', 'fehler', name ? f.email : f.name); return; }
    if (!document.getElementById('ok').checked) { zeige('Bitte das Einverständnis bestätigen.', 'fehler', document.getElementById('ok')); return; }
    var d = {
      Anliegen: f.anliegen.value, Name: name, Firma: f.firma.value.trim() || '–', 'E-Mail': email,
      Telefon: f.telefon.value.trim() || '–', 'Teamgrösse': f.teamgroesse.value || '–', Nachricht: f.nachricht.value.trim() || '–'
    };
    var payload = Object.assign({}, d, {
      _subject: 'Bauorbit-Anfrage: ' + d.Anliegen + ' – ' + name + (d.Firma !== '–' ? ' (' + d.Firma + ')' : ''),
      _replyto: email, _template: 'table', _captcha: 'false'
    });
    knopf.disabled = true; knopf.textContent = 'Wird gesendet …';
    fetch('https://formsubmit.co/ajax/' + ZIEL, {
      method: 'POST', headers: {'Content-Type':'application/json', 'Accept':'application/json'}, body: JSON.stringify(payload)
    }).then(function(r){ return r.json().then(function(j){ return {ok:r.ok, j:j}; }); })
      .then(function(res){
        if (res.ok && String(res.j.success) === 'true') {
          form.reset();
          zeige('Danke, ' + name.replace(/[<>&"]/g,'') + '. Ihre Anfrage ist angekommen. Sie hören innert zwei Arbeitstagen von uns.', 'ok');
        } else { throw new Error('nicht gesendet'); }
      })
      .catch(function(){ zeige('Senden hat nicht geklappt. <a href="' + mailtoLink(d) + '">Per E-Mail-Programm senden</a> oder direkt an ' + ZIEL + '.', 'fehler'); })
      .finally(function(){ knopf.disabled = false; knopf.textContent = 'Anfrage senden'; });
  });
})();
