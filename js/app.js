// ===========================
// ELECTROHUB - APP INIT
// ===========================

document.addEventListener('DOMContentLoaded', async () => {
  Store.init();

  // Setup bottom nav
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      if (page === 'auth' && Store.isLoggedIn()) {
        Router.navigate('profile');
      } else {
        Router.navigate(page);
      }
    });
  });

  // Setup overlay (closes bottom sheets)
  document.getElementById('overlay')?.addEventListener('click', () => {
    hideBottomSheet();
  });

  // Render initial home immediately, then sync live catalog/auth from backend
  const params = new URLSearchParams(window.location.search);
  const initialCategory = params.get('category');
  const initialPage = params.get('page');

  if (initialCategory) {
    Store.setActiveCategory(initialCategory);
    Router.navigate('shop', { category: initialCategory });
  } else if (initialPage && document.getElementById(`page-${initialPage}`)) {
    Router.navigate(initialPage);
  } else {
    Router.navigate('home');
  }

  await Store.syncFromServer();
  Router.refresh();
});
