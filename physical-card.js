(() => {
  const localPreview = ['localhost', '127.0.0.1'].includes(location.hostname);
  const trigger = document.createElement('button');
  trigger.className = 'physical-card-trigger';
  trigger.textContent = 'Need a physical card?';
  trigger.setAttribute('aria-haspopup', 'dialog');
  const dialog = document.createElement('dialog');
  dialog.className = 'physical-card-dialog';
  dialog.setAttribute('aria-labelledby', 'physical-card-title');
  dialog.innerHTML = `<button type="button" class="physical-card-close" aria-label="Close mailing address form">×</button>
    <section class="physical-card-content">
      <h2 id="physical-card-title">Want a card in the mail?</h2>
      <p class="physical-card-intro">It’s almost 2027, so we’re keeping things digital—but we know some of you love a little snail mail!</p>
      <p class="physical-card-intro">Leave your mailing details and we’ll send one your way.</p>
      <form>
        <label for="physical-card-name">Full name</label>
        <input id="physical-card-name" name="name" autocomplete="name" maxlength="150" required>
        <label for="physical-card-address">Full mailing address</label>
        <textarea id="physical-card-address" name="address" autocomplete="street-address" maxlength="1500" required></textarea>

        <div class="physical-card-trap" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <p class="physical-card-error" role="alert" hidden></p>
        <button class="physical-card-submit" type="submit">Send Me a Card</button>
      </form>
      ${localPreview ? '<p class="physical-card-preview">Local preview — test submissions aren’t sent to the Google Sheet.</p>' : ''}
    </section>
    <section class="physical-card-success" aria-live="polite" tabindex="-1" hidden>
      <svg class="physical-card-check" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24"/><path d="M16 28l8 8 16-17"/></svg><h2>You’re on the list!</h2><p>We’ll mail your card to this address.</p>
    </section>`;
  document.body.append(trigger, dialog);
  const activities = document.getElementById('thingsToDo');
  const mobilePlacement = window.matchMedia('(max-width: 1050px)');
  const placeTrigger = () => {
    if (mobilePlacement.matches && activities) activities.insertAdjacentElement('afterend', trigger);
    else document.body.append(trigger);
  };
  placeTrigger();
  mobilePlacement.addEventListener('change', placeTrigger);
  if (location.pathname.endsWith('/travel.html')) trigger.classList.add('physical-card-on-travel');
  const form = dialog.querySelector('form');
  const content = dialog.querySelector('.physical-card-content');
  const success = dialog.querySelector('.physical-card-success');
  const submit = dialog.querySelector('.physical-card-submit');
  const error = dialog.querySelector('.physical-card-error');
  let timer;
  trigger.addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.physical-card-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(timer);
    if (!success.hidden) { form.reset(); success.hidden = true; content.hidden = false; }
    trigger.focus();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const address = form.elements.address.value.trim();
    if (!name || !address) { error.textContent = 'Please enter your full name and mailing address.'; error.hidden = false; return; }
    error.hidden = true; submit.disabled = true; submit.textContent = 'Sending…';
    try {
      const response = await fetch('/api/card-request', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name,address,website:form.elements.website.value})});
      if (!response.ok) throw new Error('Unable to save');
      content.hidden = true; success.hidden = false;
      if (dialog.open) { success.focus(); timer = setTimeout(() => dialog.close(), 3000); }
    } catch {
      error.textContent = 'We couldn’t save your address. Please try again.'; error.hidden = false;
    } finally { submit.disabled = false; submit.textContent = 'Send Me a Card'; }
  });
})();
