(function($) {

  // Initialize only once, after Home is visible, so the provider measures its real width.
  function initVisitorMap() {
    var host = document.getElementById('visitor-map');
    if (!host || document.getElementById('mapmyvisitors')) return;
    var script = document.createElement('script');
    script.id = 'mapmyvisitors';
    script.type = 'text/javascript';
    script.async = true;
    script.src = host.getAttribute('data-src');
    script.onerror = function() {
      host.querySelector('.visitor-map-placeholder').textContent = 'The visitor map is currently unavailable.';
    };
    host.appendChild(script);
  }

  // 1) Hash-based navigation + fade-in + active-tab cursor
  function setActiveCursor() {
    document.querySelectorAll('.main-menu .nav-cursor').forEach(function(n){ n.remove(); });
    var $a = $('.main-menu a.active');
    if ($a.length) {
      $a.append('<span class="nav-cursor">▮</span>');
    }
  }
  $(window).on('load hashchange', function(ev){
    $('.content-region').hide().css('animation', 'none');
    $('.main-menu a').removeClass('active');

    var page = document.getElementById((location.hash || '#home').slice(1));
    if (!page || !page.classList.contains('content-region')) page = document.getElementById('home');
    var region = '#' + page.id;
    var $region = $(page);
    document.documentElement.setAttribute('data-page', page.id);
    $region.show();
    if (page.id === 'home') initVisitorMap();
    $region[0].offsetHeight;            // force reflow
    $region.css('animation', '');
    $('.main-menu a[href="'+ region +'"]').addClass('active');
    setActiveCursor();


    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 2) Theme toggle — light ("DAY") is the default; dark = terminal mode.
  //    The initial resolution happens in an inline <head> script so the page
  //    never flashes the wrong theme; this only keeps the toggle in sync.
  $(function() {
    var $btn = $('#theme-toggle');
    function updateLabel() {
      var isLight = document.documentElement.getAttribute('data-theme') === 'light';
      $btn.attr('aria-label', isLight ? 'Switch to night mode' : 'Switch to day mode');
    }
    updateLabel();
    $btn.on('click', function() {
      var isLight = document.documentElement.getAttribute('data-theme') === 'light';
      if (isLight) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
      }
      updateLabel();
    });
  });

  // 3) Status-bar live clock (Lugano / Europe-Zurich time)
  (function clock() {
    var el = document.getElementById('status-clock');
    if (!el) return;
    function tick() {
      try {
        var fmt = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Europe/Zurich',
          hour12: false,
          hour: '2-digit', minute: '2-digit', timeZoneName: 'short'
        }).format(new Date());
        el.textContent = 'LUGANO ' + fmt;
      } catch (e) {
        el.textContent = 'LUGANO · SWITZERLAND';
      }
    }
    tick();
    setInterval(tick, 30000);
  })();

  // 3a) T-MINUS countdowns for News & Forthcoming
  (function tminus() {
    var nodes = document.querySelectorAll('.news-tminus[data-date]');
    if (!nodes.length) return;
    function pad2(n){ return n < 10 ? '0' + n : '' + n; }
    function tick() {
      var now = new Date();
      // Anchor "today" at local midnight so the count doesn't flicker by hours
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      nodes.forEach(function(el) {
        var when = new Date(el.getAttribute('data-date') + 'T00:00:00');
        var days = Math.round((when - today) / 86400000);
        var label;
        el.classList.remove('past', 'imminent');
        if (days > 0) {
          label = 'T\u2212' + pad2(days) + ' DAYS';
          if (days <= 7) el.classList.add('imminent');
        } else if (days === 0) {
          label = 'T\u00B100 DAYS';
          el.classList.add('imminent');
        } else if (days >= -2) {
          // up to 2 days past: brief "just happened" marker
          label = 'T+' + pad2(-days) + ' DAYS';
          el.classList.add('past');
        } else {
          // more than 2 days past: treat the event as done
          label = 'COMPLETE';
          el.classList.add('past');
        }
        el.textContent = label;
      });
    }
    tick();
    // Re-tick at midnight so the day flips even if the tab is left open
    setInterval(tick, 60 * 60 * 1000);
  })();

  // 4) Scroll-to-top button visibility
  $(function() {
    var $scrollBtn = $('#scroll-top');
    $(window).on('scroll', function() {
      var y = window.scrollY || window.pageYOffset;
      if (y > 600) { $scrollBtn.addClass('visible'); }
      else         { $scrollBtn.removeClass('visible'); }
    });
    $scrollBtn.on('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // 4a) Console banner — easter egg for visitors who open DevTools
  (function consoleBanner(){
    if (!window.console || !console.log) return;
    var amber = 'color:#ffb000;font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.4';
    var green = 'color:#33ff66;font-family:ui-monospace,Menlo,monospace;font-weight:700';
    var dim   = 'color:#8a8576;font-family:ui-monospace,Menlo,monospace;font-size:11px';
    console.log(
      '%c\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\n' +
      '\u2588   %cTLY-001 \u00b7 BOOT OK%c          \u2588\n' +
      '\u2588   ' + String(document.querySelectorAll('#paper-list .entry').length).padStart(2,' ') + ' papers indexed        \u2588\n' +
      '\u2588   14 conferences           \u2588\n' +
      '\u2588   5 languages              \u2588\n' +
      '\u2588   \u221e espressos              \u2588\n' +
      '\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588',
      amber, green, amber
    );
    console.log('%c> source: github.com/tlyeungae', dim);
    console.log('%c> hit ` (backtick) to summon the terminal', dim);
    console.log('%c> try the konami code', dim);
  })();

  // 4b) Konami code — engineering mode
  (function konami(){
    var seq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    var pos = 0;
    document.addEventListener('keydown', function(e){
      var k = e.key;
      if (k === 'B') k = 'b'; else if (k === 'A') k = 'a';
      if (k === seq[pos]) {
        pos++;
        if (pos === seq.length) { pos = 0; engineeringMode(); }
      } else {
        pos = (k === seq[0]) ? 1 : 0;
      }
    });
    function engineeringMode(){
      document.body.classList.add('engineering-mode');
      if (window.console && console.log) {
        console.log(
          '%c> ENGINEERING MODE ENGAGED',
          'color:#33ff66;font-family:ui-monospace,monospace;font-size:14px;font-weight:700'
        );
      }
      setTimeout(function(){
        document.body.classList.remove('engineering-mode');
        if (window.console && console.log) {
          console.log('%c> ENGINEERING MODE OFF', 'color:#8a8576;font-family:ui-monospace,monospace');
        }
      }, 5200);
    }
  })();

  // 4c) Mini terminal
  $(function miniTerm(){
    var $term = $('#mini-term');
    if (!$term.length) return;
    var $output = $('#term-output');
    var $input  = $('#term-input');
    var $close  = $term.find('.term-close');
    var history = [];
    var hPos = -1;

    var $tab = $('.console-switch');
    $tab.on('click', function(){ if($term.hasClass('open')) hide(); else show(); });

    function escapeHtml(s){
      return String(s).replace(/[&<>"']/g, function(c){
        return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
      });
    }
    function out(html, cls){
      var div = document.createElement('div');
      div.className = 'term-line' + (cls ? ' ' + cls : '');
      div.innerHTML = html;
      $output[0].appendChild(div);
      $output[0].scrollTop = $output[0].scrollHeight;
    }
    function show(){
      $term.addClass('open').attr('aria-hidden','false');
      $tab.attr('aria-expanded', 'true');
      setTimeout(function(){ $input[0].focus(); }, 50);
    }
    function hide(){
      $term.removeClass('open').attr('aria-hidden','true');
      $tab.attr('aria-expanded', 'false');
      $input.blur();
    }

    var COMMANDS = {
      open: function(arg) {
        var papers = document.querySelectorAll('#paper-list .entry');
        var id = arg === 'jmp' ? 1 : Number(arg);
        var link = papers[id-1] && papers[id-1].querySelector('.download');
        if (!link) return out('No public PDF. Try open jmp or open 02.', 'err');
        window.open(link.href, '_blank', 'noopener');
        out('Opening ' + escapeHtml(papers[id-1].querySelector('.paper-title').textContent.trim()));
      },
      cite: function(arg) {
        var n = arg === 'jmp' ? '01' : arg.padStart(2, '0');
        var box = document.getElementById('cite-' + n);
        if (!box) return out('Use cite 01 through cite 04 for the working papers.', 'err');
        out(escapeHtml(box.querySelector('p').textContent));
      },
      git: function(arg) {
        if (arg !== 'log research') return out('Try git log research', 'dim');
        out('Last website update by project', 'dim');
        Array.from(document.querySelectorAll('#paper-list .entry')).sort(function(a,b) {
          return b.querySelector('time').dateTime.localeCompare(a.querySelector('time').dateTime);
        }).forEach(function(paper) {
          var code = paper.dataset.commit;
          var date = paper.querySelector('time').dateTime;
          var label = date + '  [' + paper.querySelector('.index-num').textContent + ']';
          var historyLink = code ? 'commit/' + code : 'commits/main/index.html?until=' + date + 'T23:59:59Z';
          out('<a target="_blank" rel="noopener" href="https://github.com/tlyeungae/tlyeungae.github.io/' +
            historyLink + '">' + label + '</a>  ' + escapeHtml(paper.dataset.reason));
        });
      },
      help: function(){
        out('  <span class="kw">open jmp</span>       open the job market paper');
        out('  <span class="kw">cite 01</span>        format a working paper citation');
        out('  <span class="kw">git log research</span>   recent website updates by paper');
        out('  <span class="kw">help</span>          show this list');
        out('  <span class="kw">ls</span> [target]    list research / teaching / discussion');
        out('  <span class="kw">cat</span> [file]     cv | bio | email | committee');
        out('  <span class="kw">whoami</span>         operator info');
        out('  <span class="kw">ssh</span> [host]     github | linkedin | twitter | instagram');
        out('  <span class="kw">goto</span> [tab]     home | research | discussion | code | teaching | investment | photo');
        out('  <span class="kw">theme</span> [mode]   dark | light');
        out('  <span class="kw">date</span>           local time, Lugano');
        out('  <span class="kw">echo</span> &lt;text&gt;    echo text');
        out('  <span class="kw">clear</span>          clear screen');
        out('  <span class="dim">(esc closes \u00b7 \u2191/\u2193 history)</span>');
      },
      ls: function(arg){
        if (!arg || arg === 'research' || arg === 'papers'){
          out('<span class="kw">research/</span>');
          $('#research .paper-card .paper-title').each(function(i){
            var num = (i+1).toString().padStart(2,'0');
            out('  ['+num+']  ' + escapeHtml($(this).text().trim()));
          });
        } else if (arg === 'teaching'){
          out('<span class="kw">teaching/</span>');
          $('#teaching .course-name').each(function(){
            out('  - ' + escapeHtml($(this).text().trim()));
          });
        } else if (arg === 'discussion' || arg === 'discuss'){
          out('<span class="kw">discussion/</span>');
          $('#discussion .discussion-info strong').each(function(){
            out('  - ' + escapeHtml($(this).text().trim()));
          });
        } else if (arg === '/' || arg === 'all'){
          out('home  research  discussion  code  teaching  investment  photo');
        } else {
          out('ls: ' + escapeHtml(arg) + ': no such directory', 'err');
        }
      },
      cat: function(arg){
        if (!arg) { out('cat: usage: cat [cv|bio|email|committee]', 'err'); return; }
        if (arg === 'cv' || arg === 'cv.pdf'){
          out('opening <span class="kw">CV.pdf</span>...');
          window.open(document.querySelector('.cv-action').href, '_blank', 'noopener');
        } else if (arg === 'bio' || arg === 'about'){
          var bio = ($('#home .intro-copy').first().text() || '').trim();
          out(escapeHtml(bio.slice(0,360)) + (bio.length > 360 ? ' \u2026' : ''));
        } else if (arg === 'email'){
          out('<a href="mailto:tai.lo.yeung@usi.ch" style="color:var(--amber)">tai.lo.yeung@usi.ch</a>');
          out('<a href="mailto:yeungtailo@gmail.com" style="color:var(--amber)">yeungtailo@gmail.com</a>');
        } else if (arg === 'committee'){
          out('Lorenz Kueng    \u00b7 USI');
          out('Jessica Wachter \u00b7 Wharton');
          out('Alberto Plazzi  \u00b7 USI');
        } else {
          out('cat: ' + escapeHtml(arg) + ': no such file', 'err');
        }
      },
      whoami: function(){
        out('tly@usi.ch');
        out('  Tai Lo Yeung \u00b7 \u694a\u00a0\u5927\u9b6f');
        out('  Scientific Collaborator, Department of Economics');
        out('  Universit\u00e0 della Svizzera italiana');
      },
      ssh: function(arg){
        var urls = {
          github:    'http://github.com/tlyeungae',
          linkedin:  'https://www.linkedin.com/in/tlyeungae/',
          twitter:   'https://twitter.com/tlyeungae',
          instagram: 'https://www.instagram.com/tlyeungae/'
        };
        if (urls[arg]) { out('connecting to ' + arg + '...'); window.open(urls[arg], '_blank'); }
        else { out('ssh: unknown host: ' + escapeHtml(arg||''), 'err'); }
      },
      goto: function(arg){
        var tabs = ['home','research','discussion','code','teaching','investment','photo'];
        if (tabs.indexOf(arg) !== -1){
          out('navigating to <span class="kw">#' + arg + '</span>...');
          window.location.hash = '#' + arg;
          setTimeout(hide, 300);
        } else { out('goto: unknown destination: ' + escapeHtml(arg||''), 'err'); }
      },
      theme: function(arg){
        if (arg !== 'dark' && arg !== 'light') {
          out('theme: usage: theme [dark|light]', 'err'); return;
        }
        if (arg === 'light'){
          document.documentElement.setAttribute('data-theme','light');
          localStorage.setItem('theme','light');
        } else {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('theme','dark');
        }
        // refresh toggle label
        var $btn = $('#theme-toggle');
        if ($btn.length) {
          var isLight = arg === 'light';
          $btn.attr('aria-label', isLight ? 'Switch to night mode' : 'Switch to day mode');
        }
        out('theme set to <span class="kw">' + arg + '</span>');
      },
      date: function(){
        try {
          out(new Intl.DateTimeFormat('en-GB', {
            timeZone:'Europe/Zurich', dateStyle:'full', timeStyle:'long'
          }).format(new Date()));
        } catch(e) { out(new Date().toString()); }
      },
      echo: function(arg){ out(escapeHtml(arg || '')); },
      clear: function(){ $output.empty(); greet(); },
      sudo: function(){ out('nice try.', 'err'); },
      exit: function(){ hide(); },
      konami: function(){ out('try \u2191\u2191\u2193\u2193\u2190\u2192\u2190\u2192 b a', 'dim'); }
    };

    function exec(raw){
      var cmd = raw.trim();
      out('<span class="cmd-prompt">tly@usi:~ $</span> ' + escapeHtml(cmd), 'echo');
      if (!cmd) return;
      var parts = cmd.split(/\s+/);
      var c = parts[0].toLowerCase();
      var arg = parts.slice(1).join(' ').toLowerCase();
      if (Object.prototype.hasOwnProperty.call(COMMANDS, c)) COMMANDS[c](arg);
      else out('command not found: ' + escapeHtml(c) + '. type \'help\'.', 'err');
    }

    function greet(){
      out('Try <span class="kw">open jmp</span>, <span class="kw">cite 01</span> or <span class="kw">git log research</span>.');
      out('<span class="dim">// tly-001 terminal \u00b7 type \'help\' or hit esc to close</span>');
    }
    greet();

    // Global key handler — open with ` outside inputs
    document.addEventListener('keydown', function(e){
      if (document.querySelector('dialog[open]')) return;
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === '`' || e.key === '~') {
        e.preventDefault();
        $term.hasClass('open') ? hide() : show();
      } else if (e.key === 'Escape' && $term.hasClass('open')) {
        hide();
      }
    });

    // Input handler
    $input.on('keydown', function(e){
      if (e.key === 'Enter') {
        var v = $input.val();
        if (v.trim()) { history.unshift(v); hPos = -1; }
        exec(v);
        $input.val('');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (hPos < history.length - 1) { hPos++; $input.val(history[hPos]); }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (hPos > 0) { hPos--; $input.val(history[hPos]); }
        else { hPos = -1; $input.val(''); }
      } else if (e.key === 'Escape') {
        e.preventDefault(); hide();
      } else if (e.key === 'Tab') {
        // crude tab completion
        e.preventDefault();
        var v = $input.val().trim();
        if (!v.includes(' ')) {
          var matches = Object.keys(COMMANDS).filter(function(k){ return k.startsWith(v); });
          if (matches.length === 1) $input.val(matches[0] + ' ');
          else if (matches.length > 1) out(matches.join('  '), 'dim');
        }
      }
    });

    $close.on('click', hide);
  });

  // Keep each disclosure keyboard accessible and preserve the built-in gallery.
  document.querySelectorAll('[data-expand]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var section = document.getElementById(btn.dataset.expand);
      section.hidden = !section.hidden;
      btn.setAttribute('aria-expanded', String(!section.hidden));
    });
  });
  document.querySelectorAll('.copy-citation').forEach(function(btn){
    btn.addEventListener('click', async function(){
      var text = btn.previousElementSibling;
      try {
        await navigator.clipboard.writeText(text.textContent);
        btn.textContent = 'Copied';
      } catch (e) {
        window.getSelection().selectAllChildren(text);
        btn.textContent = 'Selected for copying';
      }
      setTimeout(function(){ btn.textContent='Copy citation'; }, 2200);
    });
  });
})(jQuery);

// Research figures: native modal focus management, grouped by paper.
(function figureViewer() {
  var dialog = document.getElementById('figure-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  var image = document.getElementById('figure-viewer-image');
  var stage = document.getElementById('figure-viewer-stage');
  var title = document.getElementById('figure-viewer-title');
  var caption = document.getElementById('figure-viewer-caption');
  var position = document.getElementById('figure-viewer-position');
  var original = document.getElementById('figure-viewer-original');
  var previous = document.getElementById('figure-viewer-prev');
  var next = document.getElementById('figure-viewer-next');
  var zoomIn = document.getElementById('figure-viewer-in');
  var zoomOut = document.getElementById('figure-viewer-out');
  var fit = document.getElementById('figure-viewer-fit');
  var zoomLabel = document.getElementById('figure-viewer-zoom');
  var close = document.getElementById('figure-viewer-close');
  var figures = [], index = 0, zoom = 1, opener = null;

  function sizeImage(preserveCenter) {
    if (!dialog.open || !image.naturalWidth) return;
    var centerX = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
    var centerY = (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight;
    var box = stage.getBoundingClientRect();
    var width = Math.min(stage.clientWidth, Math.floor(box.width)) - 32;
    var height = Math.min(stage.clientHeight, Math.floor(box.height)) - 32;
    var scale = Math.min(width / image.naturalWidth, height / image.naturalHeight, 1) * zoom;
    image.style.width = Math.max(1, Math.floor(image.naturalWidth * scale)) + 'px';
    image.style.height = Math.max(1, Math.floor(image.naturalHeight * scale)) + 'px';
    zoomLabel.textContent = Math.round(scale * 100) + '%';
    zoomOut.disabled = zoom <= 1;
    zoomIn.disabled = zoom >= 4;
    fit.setAttribute('aria-pressed', String(zoom === 1));
    stage.scrollLeft = preserveCenter ? centerX * stage.scrollWidth - stage.clientWidth / 2 : 0;
    stage.scrollTop = preserveCenter ? centerY * stage.scrollHeight - stage.clientHeight / 2 : 0;
  }
  function setZoom(value) {
    zoom = Math.max(1, Math.min(4, value));
    sizeImage(zoom !== 1);
  }
  function showFigure(number) {
    if (number < 0 || number >= figures.length) return;
    index = number;
    zoom = 1;
    var source = figures[index].querySelector('img');
    image.alt = source.alt;
    image.src = source.currentSrc || source.src;
    caption.textContent = figures[index].querySelector('figcaption').textContent.trim();
    position.textContent = 'Figure ' + (index + 1) + ' / ' + figures.length;
    original.href = image.src;
    previous.disabled = index === 0;
    next.disabled = index === figures.length - 1;
    if (image.complete) requestAnimationFrame(function() { sizeImage(false); });
  }
  document.querySelectorAll('#research .paper-card').forEach(function(card) {
    var gallery = Array.from(card.querySelectorAll('.figure-card'));
    var paperTitle = card.querySelector('.paper-title').textContent.trim();
    var cover = card.querySelector('.paper-thumb');
    if (cover) cover.addEventListener('click', function(){
      gallery[0].querySelector('.figure-open').click();
    });
    gallery.forEach(function(figure, number) {
      var thumbnail = figure.querySelector('img');
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'figure-open';
      button.setAttribute('aria-label', 'Enlarge figure ' + (number + 1) + ': ' + paperTitle);
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', dialog.id);
      thumbnail.before(button);
      button.appendChild(thumbnail);
      var label = document.createElement('span');
      label.className = 'figure-open-label';
      label.textContent = '↗ Enlarge figure';
      label.setAttribute('aria-hidden', 'true');
      button.appendChild(label);
      button.addEventListener('click', function() {
        opener = cover || button;
        figures = gallery;
        title.textContent = paperTitle;
        showFigure(number);
        dialog.showModal();
        document.documentElement.classList.add('figure-viewer-open');
        close.focus();
        requestAnimationFrame(function() { sizeImage(false); });
      });
    });
  });
  image.addEventListener('load', function() { sizeImage(false); });
  previous.addEventListener('click', function() { showFigure(index - 1); });
  next.addEventListener('click', function() { showFigure(index + 1); });
  zoomIn.addEventListener('click', function() { setZoom(zoom + 0.5); });
  zoomOut.addEventListener('click', function() { setZoom(zoom - 0.5); });
  fit.addEventListener('click', function() { setZoom(1); });
  close.addEventListener('click', function() { dialog.close(); });
  dialog.addEventListener('close', function() {
    document.documentElement.classList.remove('figure-viewer-open');
    if (opener && opener.getClientRects().length) opener.focus({ preventScroll: true });
  });
  function outsideDialog(event) {
    var box = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom);
  }
  var backdropDown = false;
  dialog.addEventListener('pointerdown', function(event) { backdropDown = outsideDialog(event); });
  dialog.addEventListener('click', function(event) {
    if (backdropDown && outsideDialog(event)) dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener('keydown', function(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Tab') {
      var controls = Array.from(dialog.querySelectorAll('button:not(:disabled), a[href], [tabindex="0"]'))
        .filter(function(control) { return control.getClientRects().length; });
      var first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (event.key === 'ArrowLeft') showFigure(index - 1);
    else if (event.key === 'ArrowRight') showFigure(index + 1);
    else if (event.key === '+' || event.key === '=') setZoom(zoom + 0.5);
    else if (event.key === '-') setZoom(zoom - 0.5);
    else if (event.key === '0') setZoom(1);
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  window.addEventListener('hashchange', function() { if (dialog.open) dialog.close(); });
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(function() { sizeImage(false); }).observe(stage);
  } else {
    window.addEventListener('resize', function() { sizeImage(false); });
  }
})();


/* ===== Research tag filter — OR within a group, AND across groups ===== */
;(function(){
  function init(){
    var bar = document.getElementById('research-filter');
    var list = document.getElementById('paper-list');
    if (!bar || !list) return;
    var chips = Array.prototype.slice.call(bar.querySelectorAll('.filter-chip'));
    var cards = Array.prototype.slice.call(list.querySelectorAll('.paper-card'));
    var countEl = document.getElementById('filter-count');
    var emptyEl = document.getElementById('filter-empty');
    var clearBtn = document.getElementById('filter-clear');
    var total = cards.length;
    var all = bar.querySelector('.all-papers');
    var more = document.getElementById('more-filters');
    var topics = document.getElementById('subjects');
    more.addEventListener('click', function() {
      topics.hidden = !topics.hidden;
      more.setAttribute('aria-expanded', String(!topics.hidden));
    });
    all.addEventListener('click', function(){ clearBtn.click(); });
    function apply(){
      var byGroup = {};
      chips.forEach(function(c){
        if (c.classList.contains('active')){
          var g = c.getAttribute('data-group');
          (byGroup[g] = byGroup[g] || []).push(c.getAttribute('data-tag'));
        }
      });
      var groups = Object.keys(byGroup);
      var shown = 0;
      cards.forEach(function(card){
        var tags = (card.getAttribute('data-tags') || '').split(/\s+/);
        var ok = groups.every(function(g){
          return byGroup[g].some(function(t){ return tags.indexOf(t) !== -1; });
        });
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (countEl) countEl.textContent = groups.length ? (shown + ' / ' + total + ' shown') : (total + ' papers');
      if (emptyEl) emptyEl.hidden = (shown !== 0);
      all.setAttribute('aria-pressed', String(!groups.length));
      var extras = groups.filter(function(g){ return g !== 'status'; }).length;
      more.classList.toggle('has-filters', !!extras);
      if (clearBtn) clearBtn.hidden = !extras;
      syncURL();
    }
    function syncURL(){
      var active = chips.filter(function(c){ return c.classList.contains('active'); })
                        .map(function(c){ return c.getAttribute('data-tag'); });
      try {
        var qs = active.length ? ('?tags=' + active.join(',')) : '';
        history.replaceState(null, '', location.pathname + qs + location.hash);
      } catch (e) { /* file:// or unsupported context — filtering still works */ }
    }
    function restore(){
      var m = /[?&]tags=([^#&]+)/.exec(location.search);
      if (!m) return;
      var want = decodeURIComponent(m[1]).split(',');
      chips.forEach(function(c){
        if (want.indexOf(c.getAttribute('data-tag')) !== -1){
          c.classList.add('active');
          c.setAttribute('aria-pressed', 'true');
        }
      });
    }
    chips.forEach(function(c){
      c.addEventListener('click', function(){
        if(c.dataset.group === 'status') {
          chips.filter(function(other){return other !== c && other.dataset.group === 'status';}).forEach(function(other){
            other.classList.remove('active');
            other.setAttribute('aria-pressed','false');
          });
        }
        var on = c.classList.toggle('active');
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        apply();
      });
    });
    if (clearBtn) clearBtn.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); c.setAttribute('aria-pressed', 'false'); });
      apply();
    });
    restore();
    apply();
  }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();

(function mobileMenu(){
  const toggle = document.querySelector('.mobile-menu');
  const nav = document.querySelector('.navbar');
  function setOpen(open) {
    toggle.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  }
  toggle.addEventListener('click',()=>setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a')) setOpen(false);});
  window.addEventListener('hashchange',()=>setOpen(false));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){
      setOpen(false);
      toggle.focus();
    }
  });
})();
