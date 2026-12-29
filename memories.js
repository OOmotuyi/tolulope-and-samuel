(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('wish'), files = get('files'), share = get('share-media');
  const message = () => 'Dear Tolulope & Samuel,\n\n' + get('words').value.trim() + '\n\n— ' + get('author').value.trim() + '\nTolulope & Samuel · December 29, 2026';
  const status = get('wish-status'), media = get('media-status');
  async function copyNote() {
    if (!form.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(message());
      status.textContent = 'Note copied. Paste it into a message to Tolulope or Samuel.';
    } catch {
      get('words').select();
      status.textContent = 'Copy the selected text and send it with your name.';
    }
  }
  for (const id of ['author','words']) {
    const field = get(id);
    field.addEventListener('input', () => {
      const words = get('words').value.trim();
      const author = get('author').value.trim();
      document.querySelector('.note-preview').hidden = !words;
      get('letter-text').textContent = words;
      get('letter-signature').textContent = author ? '— ' + author : '';
      field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.');
      status.textContent = '';
    });
  }
  get('copy').addEventListener('click', copyNote);
  const endpoint = form.dataset.endpoint;
  const save = get('save-note'), send = get('share-note');
  if (!navigator.share) send.textContent = 'Open email draft';
  if (endpoint) {
    save.hidden = false;
    get('note-info').textContent = 'Save adds your name and note to the couple’s Google Doc, visible to people with access to it. You can also share directly from your phone.';
  }
  let submission;
  let busy = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!endpoint) {send.click();return;}
    if (busy || !form.reportValidity()) return;
    const name = get('author').value.trim(), note = get('words').value.trim();
    if (!name || !note) return;
    if (!submission || name !== submission.name || note !== submission.note) {
      const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
      submission = {name,note,id};
    }
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),35000);
    save.disabled = send.disabled = busy = true;
    get('author').readOnly = get('words').readOnly = true;
    status.textContent = 'Saving your note…';
    try {
      const response = await fetch(endpoint,{method:'POST',body:JSON.stringify(submission),
        headers:{'Content-Type':'text/plain;charset=utf-8'},credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
      if (!response.ok || (await response.json()).ok !== true) throw Error('No confirmation');
      status.textContent = 'Thank you! Your note was saved to our guestbook.';
      form.reset();
      document.querySelector('.note-preview').hidden = true;
      submission = null;
    } catch {
      status.textContent = 'We couldn’t confirm the save. Please try again or share your note directly.';
    } finally {
      clearTimeout(timeout);
      save.disabled = send.disabled = busy = false;
      get('author').readOnly = get('words').readOnly = false;
    }
  });
  send.addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    status.textContent = '';
    if (!navigator.share) {
      status.textContent = 'Choose the couple’s email address and send, or copy the note to your messaging app.';
      location.href = 'mailto:?subject=Wedding%20guestbook&body=' + encodeURIComponent(message());
      return;
    }
    try {
      await navigator.share({text: message()});
      status.textContent = 'Your note is still here if you need it.';
    } catch (e) {
      status.textContent = e.name === 'AbortError' ? 'Sharing canceled. Your note is still here.' : 'Use Copy note to send your message.';
    }
  });
  function selection() { return {files:Array.from(files.files)}; }
  const fallback = 'Open your photo library, select photos or a video, then use Share to send them to Tolulope or Samuel.';
  if (!navigator.share || !navigator.canShare) {
    files.hidden = share.hidden = document.querySelector('label[for="files"]').hidden = true;
    media.textContent = fallback;
    return;
  }
  files.addEventListener('change', () => {
    share.disabled = true;
    media.textContent = '';
    if (!files.files.length) return;
    try {
      if (navigator.canShare(selection())) {
        share.disabled = false;
        media.textContent = 'Selected files: ' + files.files.length;
        return;
      }
    } catch {}
    media.textContent = 'Try one smaller file. ' + fallback;
  });
  share.addEventListener('click', async () => {
    if (!files.files.length) return;
    share.disabled = true;
    try {
      await navigator.share(selection());
      files.value = '';
      media.textContent = 'You can select more photos or videos.';
    } catch (e) {
      share.disabled = false;
      media.textContent = e.name === 'AbortError' ? 'Sharing canceled. You can try again.' : fallback;
    }
  });
})();
