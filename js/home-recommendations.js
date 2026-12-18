/**
 * Homepage "Recommendations" poster grid (Filmbox-style), editorial picks from catalog-demo.json.
 */
(function () {
    'use strict';

  if (document.body.getAttribute('data-page') !== 'index') return;

  var mount = document.getElementById('home-recommend-grid');
  if (!mount) return;

  var ART = [
    'images/games/premium/poster-megaways.webp',
    'images/games/premium/poster-hold-spin.webp',
    'images/games/premium/poster-live-roulette.webp',
    'images/games/premium/poster-live-baccarat.webp',
    'images/games/premium/poster-fishing.webp',
    'images/games/premium/poster-classic-fruit.webp',
    'images/games/premium/poster-game-show.webp',
    'images/games/premium/poster-live-blackjack.webp',
    'images/games/premium/poster-promo-welcome.webp',
    'images/games/premium/poster-sports-football.webp'
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/"/g, '&quot;');
  }

  function buildPoster(game, imageSrc, index) {
    var article = document.createElement('article');
    article.className = 'game-tile game-tile--poster';
    article.setAttribute('role', 'listitem');

    var media = document.createElement('div');
    media.className = 'game-tile__media';
    var img = document.createElement('img');
    img.src = imageSrc || ART[index % ART.length];
    img.alt = '';
    img.width = 240;
    img.height = 360;
    img.loading = index < 5 ? 'eager' : 'lazy';
    img.decoding = 'async';
    media.appendChild(img);

    var top = document.createElement('div');
    top.className = 'game-tile__top';
    top.innerHTML =
      '<span class="game-tile__badge">Editorial</span>' +
      '<button type="button" class="game-tile__add" aria-label="Save to reading list">+</button>';
    media.appendChild(top);

    var body = document.createElement('div');
    body.className = 'game-tile__body game-tile__body--poster';
    body.innerHTML =
      '<h3 class="game-tile__name">' +
      esc(game.name) +
      '</h3><p class="game-tile__meta">' +
      esc([game.provider, game.tag].filter(Boolean).join(' · ')) +
      ' · Guide</p>';

    var watch = document.createElement('a');
    watch.className = 'game-tile__watch btn btn--gold btn--sm';
    watch.href = '/slots';
    watch.textContent = 'Read guide';

    media.appendChild(watch);
    media.appendChild(body);
    article.appendChild(media);
    return article;
  }

  fetch('data/catalog-demo.json', { credentials: 'same-origin' })
    .then(function (r) {
      if (!r.ok) throw new Error('catalog');
      return r.json();
    })
    .then(function (data) {
      var picks = [];
      (data.slots && data.slots.shelves ? data.slots.shelves : []).forEach(function (shelf) {
        (shelf.games || []).slice(0, 2).forEach(function (g) {
          if (picks.length < 10) picks.push(g);
        });
      });
      mount.innerHTML = '';
      mount.setAttribute('role', 'list');
      picks.forEach(function (g, i) {
        mount.appendChild(buildPoster(g, ART[i], i));
      });
    })
    .catch(function () {
      mount.innerHTML =
        '<p class="section__desc">Recommendations will load when you refresh — explore <a href="/slots">slots guides</a>.</p>';
    });
})();