// The one contact form. Copy it to the site's public/ folder unchanged and load it in <head>:
//   <script defer src="/contact-form.js"></script>
// On a contact page:      <contact-form site="Adstalgia" form-id="abcdwxyz"></contact-form>
// As a pop-up, once per page, opened by any <button type="button" data-contact-open>Contact</button>:
//   <contact-form popup site="Ebb Tide" form-id="abcdwxyz"></contact-form>
// form-id is the last part of the form's https://formspree.io/f/... address. It is public; never put an email
// address here. Without one, the Send button is off.
// The message is sent from the page. If the form has CAPTCHA on in Formspree, that is refused, so the visitor is
// taken to Formspree's robot check instead and the message goes from there. Both work with no change here.
// Optional: extra="Label" adds one more text box that may be left empty.
// It takes the site's font and text colour. To fit a site, set --contact-accent, --contact-on-accent,
// --contact-field, --contact-line, --contact-radius, and for the pop-up --contact-surface and --contact-text.
(function () {
  var CSS =
    ':host{display:block;max-width:30rem}:host([popup]){display:contents}' +
    '*{box-sizing:border-box}' +
    'form{display:grid;gap:1rem;font:inherit}' +
    'label{display:grid;gap:.35rem}' +
    'input,textarea,button{font:inherit;color:inherit;border-radius:var(--contact-radius,0)}' +
    'input,textarea{width:100%;min-width:0;padding:.6rem .7rem;background:var(--contact-field,transparent);border:1px solid var(--contact-line,currentColor)}' +
    'textarea{resize:vertical}' +
    '.trap{position:absolute;left:-9999px;width:1px;height:1px}' +
    '.send{justify-self:start;min-height:44px;padding:.6rem 1.4rem;border:1px solid var(--contact-accent,#111);background:var(--contact-accent,#111);color:var(--contact-on-accent,#fff);cursor:pointer}' +
    '.send:disabled{opacity:.5;cursor:default}' +
    ':focus-visible{outline:3px solid currentColor;outline-offset:2px}' +
    '.status{margin:0}.status:empty{display:none}' +
    'dialog{width:min(30rem,calc(100vw - 2rem));max-height:calc(100dvh - 2rem);overflow:auto;padding:1.5rem;border:0;border-radius:var(--contact-radius,0);background:var(--contact-surface,#fff);color:var(--contact-text,#111);font-size:1rem;font-weight:400;line-height:1.5;letter-spacing:normal;text-align:left;text-transform:none}' +
    'dialog::backdrop{background:rgb(0 0 0/.5)}' +
    '.top{display:flex;align-items:center;justify-content:space-between;margin:0 0 1rem}' +
    'h2{margin:0;font:inherit;font-size:1.5rem;font-weight:700}' +
    '.close{width:44px;height:44px;margin:-.5rem -.75rem -.5rem 0;border:0;background:none;font-size:1.5rem;line-height:1;cursor:pointer}';

  function el(tag, props) {
    var node = Object.assign(document.createElement(tag), props);
    for (var i = 2; i < arguments.length; i++) node.append(arguments[i]);
    return node;
  }

  function field(text, tag, props) {
    return el('label', {}, text, el(tag, props));
  }

  class ContactForm extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      var site = this.getAttribute('site') || document.title;
      var id = this.getAttribute('form-id') || '';
      var extra = this.getAttribute('extra');
      var send = el('button', { type: 'submit', className: 'send', textContent: 'Send message', disabled: !id });
      var status = el('p', { className: 'status' });
      status.setAttribute('role', 'status');
      // Hidden from people. Formspree drops messages from bots that fill it in.
      var trap = el('input', { className: 'trap', name: '_gotcha', tabIndex: -1, autocomplete: 'off' });
      trap.setAttribute('aria-hidden', 'true');

      var form = el('form', { method: 'post', action: 'https://formspree.io/f/' + encodeURIComponent(id) },
        el('input', { type: 'hidden', name: '_subject', value: site + ': contact form' }),
        trap,
        field('Name', 'input', { name: 'name', autocomplete: 'name', maxLength: 100, required: true }),
        field('Email', 'input', { type: 'email', name: 'email', autocomplete: 'email', maxLength: 200, required: true }),
        field('Message', 'textarea', { name: 'message', rows: 5, maxLength: 3000, required: true }));
      if (extra) form.append(field(extra, 'input', { name: extra, maxLength: 200 }));
      form.append(send, status);

      form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (!id || send.disabled) return;
        send.disabled = true;
        send.textContent = 'Sending…';
        status.textContent = '';
        try {
          var answer = await fetch(form.action, {
            method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form),
          });
          if (answer.status === 403) { form.submit(); return; }
          if (!answer.ok) throw new Error('Formspree answered ' + answer.status);
          form.reset();
          status.textContent = 'Thank you! Your message is on its way.';
        } catch (error) {
          // What was typed stays, so it can be sent again.
          console.error(error);
          status.textContent = 'Your message did not send. Please try again.';
        }
        send.disabled = false;
        send.textContent = 'Send message';
      });

      var root = this.attachShadow({ mode: 'open' });
      root.append(el('style', { textContent: CSS }));
      if (!this.hasAttribute('popup')) { root.append(form); return; }

      var close = el('button', { type: 'button', className: 'close', textContent: '\u00d7' });
      close.setAttribute('aria-label', 'Close');
      var dialog = el('dialog', {}, el('div', { className: 'top' }, el('h2', { id: 'title', textContent: 'Contact' }), close), form);
      dialog.setAttribute('aria-labelledby', 'title');
      close.addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
      dialog.addEventListener('close', function () { status.textContent = ''; });
      root.append(dialog);
      this.open = function () { dialog.showModal(); form.elements.name.focus(); };
    }
  }
  customElements.define('contact-form', ContactForm);

  document.addEventListener('click', function (event) {
    if (!event.target.closest('[data-contact-open]')) return;
    var popup = document.querySelector('contact-form[popup]');
    if (popup) popup.open();
  });
})();
