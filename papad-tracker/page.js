// Copies the email address, for phones without an email app set up.
const button = document.getElementById('copy');
const status = document.getElementById('copied');
if (navigator.clipboard) {
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById('mail').textContent);
      button.textContent = 'Copied';
      status.textContent = 'Email address copied';
    } catch {
      getSelection().selectAllChildren(document.getElementById('mail'));
      button.textContent = 'Address selected';
      status.textContent = 'Could not copy. The address is selected.';
    }
    setTimeout(() => { button.textContent = 'Copy address'; status.textContent = ''; }, 3000);
  });
}
