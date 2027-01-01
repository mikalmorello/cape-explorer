// Google Analytics. Does nothing until ID is filled in (for example 'G-ABC123').
// Set ASK to true where visitors must agree first.
(function () {
  var ID = 'G-NM2611L8N6';
  var ASK = false;
  if (!ID) return;
  function load() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', ID);
  }
  if (!ASK) return load();
  var saved;
  try { saved = localStorage.getItem('analytics-ok'); } catch (e) {}
  if (saved === 'yes') return load();
  if (saved === 'no') return;
  function ask() {
    var box = document.createElement('div');
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Visit counting');
    box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:1000;background:#fff;color:#111;border:1px solid #999;border-radius:8px;padding:12px;font:14px/1.4 sans-serif';
    box.appendChild(document.createTextNode('May we count your visit with Google Analytics? '));
    [['yes', 'Yes'], ['no', 'No thanks']].forEach(function (choice) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = choice[1];
      b.style.cssText = 'margin:4px 4px 0;padding:6px 12px';
      b.onclick = function () {
        try { localStorage.setItem('analytics-ok', choice[0]); } catch (e) {}
        box.remove();
        if (choice[0] === 'yes') load();
      };
      box.appendChild(b);
    });
    document.body.appendChild(box);
  }
  if (document.body) ask(); else document.addEventListener('DOMContentLoaded', ask);
})();
