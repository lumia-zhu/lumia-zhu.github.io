// Keep all three stages readable before enhancement and when scripts are disabled.
const tabList = document.querySelector('.tabs');
const tabs = [...tabList.querySelectorAll('[role="tab"]')];
const stages = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));

function activateTab(index) {
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    stages[i].hidden = i !== index;
  });
}

tabs.forEach((tab, i) => {
  stages[i].setAttribute('role', 'tabpanel');
  stages[i].setAttribute('aria-labelledby', tab.id);
  stages[i].tabIndex = 0;
  tab.addEventListener('click', () => activateTab(i));
  tab.addEventListener('keydown', event => {
    const keys = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    activateTab(keys[event.key]);
    tabs[keys[event.key]].focus();
  });
});
function showLinkedStage() {
  const index = stages.findIndex(stage => stage.id === location.hash.slice(1));
  if (index !== -1) activateTab(index);
}
activateTab(0);
showLinkedStage();
window.addEventListener('hashchange', showLinkedStage);
tabList.hidden = false;

const dialog = document.querySelector('dialog');
if (dialog.showModal) {
  const preview = dialog.querySelector('img');
  for (const link of document.querySelectorAll('.figure-link')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      preview.src = link.href;
      preview.alt = link.dataset.previewAlt || link.querySelector('img').alt;
      dialog.querySelector('a').href = link.href;
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

const copy = document.getElementById('copy');
const citation = document.getElementById('bibtex');
const statusText = document.getElementById('copy-status');
copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent.trim() + '\n');
    statusText.textContent = 'Citation copied to clipboard.';
  } catch {
    citation.closest('pre').focus();
    window.getSelection().selectAllChildren(citation);
    statusText.textContent = 'Citation selected. Press Ctrl+C (or Command+C) to copy.';
  }
});
