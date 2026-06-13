(function () {
  function selectAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function initMobileMenu() {
    var button = document.querySelector('[data-menu-toggle]');
    var panel = document.querySelector('[data-mobile-menu]');

    if (!button || !panel) {
      return;
    }

    button.addEventListener('click', function () {
      panel.classList.toggle('is-open');
      button.textContent = panel.classList.contains('is-open') ? '×' : '☰';
    });
  }

  function initHero() {
    var hero = document.querySelector('[data-hero]');

    if (!hero) {
      return;
    }

    var slides = selectAll('[data-hero-slide]', hero);
    var dots = selectAll('[data-hero-dot]', hero);
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5000);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        show(index);
        start();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(current - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(current + 1);
        start();
      });
    }

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function initFilters() {
    selectAll('[data-filter-root]').forEach(function (root) {
      var input = root.querySelector('[data-filter-input]');
      var chips = selectAll('[data-filter-value]', root);
      var cards = selectAll('.movie-card', root);
      var empty = root.querySelector('[data-empty-state]');
      var activeChip = 'all';

      function applyFilter() {
        var query = input ? input.value.trim().toLowerCase() : '';
        var visible = 0;

        cards.forEach(function (card) {
          var haystack = (card.getAttribute('data-search') || '').toLowerCase();
          var chipMatch = activeChip === 'all' || haystack.indexOf(activeChip) !== -1;
          var queryMatch = !query || haystack.indexOf(query) !== -1;
          var shouldShow = chipMatch && queryMatch;

          card.style.display = shouldShow ? '' : 'none';
          if (shouldShow) {
            visible += 1;
          }
        });

        if (empty) {
          empty.classList.toggle('is-visible', visible === 0);
        }
      }

      if (input) {
        input.addEventListener('input', applyFilter);
      }

      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          activeChip = chip.getAttribute('data-filter-value') || 'all';
          chips.forEach(function (item) {
            item.classList.toggle('is-active', item === chip);
          });
          applyFilter();
        });
      });
    });
  }

  function movieCardTemplate(movie) {
    return [
      '<article class="movie-card" data-title="' + escapeHtml(movie.title) + '">',
      '  <a href="' + escapeHtml(movie.url) + '" class="movie-link" aria-label="观看 ' + escapeHtml(movie.title) + '">',
      '    <div class="poster-wrap">',
      '      <img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
      '      <div class="poster-mask"></div>',
      '      <span class="play-float">▶</span>',
      '      <span class="type-badge">' + escapeHtml(movie.type) + '</span>',
      '    </div>',
      '    <div class="movie-info">',
      '      <h3>' + escapeHtml(movie.title) + '</h3>',
      '      <div class="card-meta"><span>' + escapeHtml(movie.region) + '</span><span>' + escapeHtml(movie.year) + '</span></div>',
      '      <p>' + escapeHtml(movie.genre) + '</p>',
      '    </div>',
      '  </a>',
      '</article>'
    ].join('');
  }

  function initSearchPage() {
    var grid = document.querySelector('[data-search-results]');
    var input = document.querySelector('[data-search-page-input]');
    var title = document.querySelector('[data-search-title]');

    if (!grid || !window.SEARCH_MOVIES) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var initialQuery = (params.get('q') || '').trim();

    if (input) {
      input.value = initialQuery;
    }

    function render(query) {
      var lower = query.trim().toLowerCase();
      var results = window.SEARCH_MOVIES.filter(function (movie) {
        var haystack = [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags, movie.oneLine]
          .join(' ')
          .toLowerCase();
        return !lower || haystack.indexOf(lower) !== -1;
      }).slice(0, 240);

      if (title) {
        title.textContent = lower ? '搜索结果：' + query : '全部影片搜索';
      }

      grid.innerHTML = results.length
        ? results.map(movieCardTemplate).join('\n')
        : '<div class="empty-state is-visible">未找到相关影片</div>';
    }

    if (input) {
      input.addEventListener('input', function () {
        render(input.value);
      });
    }

    render(initialQuery);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initHero();
    initFilters();
    initSearchPage();
  });
})();
