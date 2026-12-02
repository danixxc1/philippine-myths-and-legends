try {
  if (localStorage.getItem('folklore-theme') === 'light') {
    document.documentElement.dataset.theme = 'light';
    document.querySelector('meta[name="theme-color"]').content = '#f7efdb';
  }
} catch { /* The default theme also works without browser storage. */ }
