// Fragranza add-on: perfume photos + sorting.
// Photo file = images/<perfume id>.jpg  (example: images/1.jpg)
// Or set "photo": "images/name.jpg" on a perfume in perfumes.json.
(function () {
  const style = document.createElement('style');
  style.textContent =
    '.p-photo{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:#fff;border-radius:var(--radius-sm);margin-bottom:12px}' +
    '.sort-box{display:block;width:100%;max-width:280px;margin-bottom:14px;padding:8px 14px;border-radius:99px;' +
    'border:.5px solid var(--border2);background:var(--bg2);color:var(--text);font:300 12px Poppins,sans-serif}';
  document.head.appendChild(style);

  const sort = document.createElement('select');
  sort.className = 'sort-box';
  sort.setAttribute('aria-label', 'Sort perfumes');
  sort.innerHTML =
    '<option value="">Sort: Featured</option>' +
    '<option value="az">Sort: Name, A to Z</option>' +
    '<option value="low">Sort: Price, low to high</option>' +
    '<option value="high">Sort: Price, high to low</option>';
  sort.onchange = () => renderCatalog();
  document.querySelector('.dd-row').after(sort);

  const title = p => p.displayName || p.name;
  // Price used for sorting: the cheapest size on sale for that perfume
  const fromPrice = p => {
    const list = SIZES.filter(s => p.prices[s] > 0).map(s => effectivePrice(p, s));
    return list.length ? Math.min(...list) : null;
  };

  const original = renderCatalog;
  renderCatalog = function () {
    original();
    const box = document.getElementById('catalog');
    const items = [...box.querySelectorAll('.p-card')].map(card => {
      const name = card.querySelector('.p-display-name').lastChild.textContent;
      return { card, p: perfumes.find(x => title(x) === name) };
    }).filter(x => x.p);

    if (sort.value) {
      items.sort((a, b) => {
        if (sort.value !== 'az') {
          const x = fromPrice(a.p), y = fromPrice(b.p);
          if (x === null || y === null) return (x === null) - (y === null);
          if (x !== y) return sort.value === 'low' ? x - y : y - x;
        }
        return title(a.p).localeCompare(title(b.p));
      });
    }

    items.forEach(({ card, p }, i) => {
      box.appendChild(card);
      card.querySelector('.p-sl').textContent = (i + 1) + '.';
      const img = document.createElement('img');
      img.className = 'p-photo';
      img.alt = title(p);
      img.loading = 'lazy';
      img.onerror = () => img.remove();   // no photo yet: card looks as before
      img.src = p.photo || 'images/' + p.id + '.jpg';
      card.prepend(img);
      // Open your site with #ids at the end to see each photo's file name
      if (location.hash === '#ids') {
        const tag = document.createElement('div');
        tag.className = 'p-note';
        tag.textContent = 'Photo file: images/' + p.id + '.jpg';
        card.querySelector('.p-header').after(tag);
      }
    });
  };
  if (perfumes.length) renderCatalog();
})();
