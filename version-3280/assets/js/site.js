(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  function normalize(value) {
    return (value || '').toString().trim().toLowerCase();
  }

  function setupMenu() {
    var toggle = document.querySelector('[data-mobile-toggle]');
    var panel = document.querySelector('[data-mobile-panel]');
    if (!toggle || !panel) {
      return;
    }
    toggle.addEventListener('click', function () {
      panel.classList.toggle('open');
    });
  }

  function setupHeaderSearch() {
    document.querySelectorAll('[data-search-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = form.querySelector('input[name="q"], input[type="search"]');
        var query = input ? input.value.trim() : '';
        var url = 'search.html';
        if (query) {
          url += '?q=' + encodeURIComponent(query);
        }
        window.location.href = url;
      });
    });
  }

  function setupHero() {
    var slider = document.querySelector('[data-hero-slider]');
    if (!slider) {
      return;
    }
    var slides = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-hero-dot]'));
    var prev = slider.querySelector('[data-hero-prev]');
    var next = slider.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === index);
      });
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        show(dotIndex);
        restart();
      });
    });
    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        restart();
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        restart();
      });
    }
    show(0);
    restart();
  }

  function cardText(card) {
    return normalize([
      card.getAttribute('data-title'),
      card.getAttribute('data-year'),
      card.getAttribute('data-category'),
      card.getAttribute('data-tags'),
      card.textContent
    ].join(' '));
  }

  function setupLocalFilters() {
    document.querySelectorAll('[data-filter-area]').forEach(function (area) {
      var input = area.querySelector('[data-local-search]');
      var sort = area.querySelector('[data-local-sort]');
      var list = area.parentElement.querySelector('[data-card-list]');
      if (!list) {
        return;
      }
      var cards = Array.prototype.slice.call(list.querySelectorAll('.movie-card'));

      function apply() {
        var query = normalize(input ? input.value : '');
        cards.forEach(function (card) {
          card.classList.toggle('hidden-card', query && cardText(card).indexOf(query) === -1);
        });
      }

      function sortCards() {
        var value = sort ? sort.value : 'default';
        var visibleCards = Array.prototype.slice.call(cards);
        if (value === 'year') {
          visibleCards.sort(function (a, b) {
            return parseInt(b.getAttribute('data-year') || '0', 10) - parseInt(a.getAttribute('data-year') || '0', 10);
          });
        } else if (value === 'title') {
          visibleCards.sort(function (a, b) {
            return (a.getAttribute('data-title') || '').localeCompare(b.getAttribute('data-title') || '', 'zh-CN');
          });
        } else if (value === 'hot') {
          visibleCards.reverse();
        } else {
          visibleCards.sort(function (a, b) {
            return cards.indexOf(a) - cards.indexOf(b);
          });
        }
        visibleCards.forEach(function (card) {
          list.appendChild(card);
        });
      }

      if (input) {
        input.addEventListener('input', apply);
      }
      if (sort) {
        sort.addEventListener('change', sortCards);
      }
    });
  }

  function setupSearchPage() {
    var input = document.getElementById('searchInput');
    var button = document.getElementById('searchButton');
    var category = document.getElementById('searchCategory');
    var list = document.getElementById('searchResults');
    if (!input || !list) {
      return;
    }
    var cards = Array.prototype.slice.call(list.querySelectorAll('.movie-card'));
    var params = new URLSearchParams(window.location.search);
    var initial = params.get('q') || '';
    input.value = initial;

    function apply() {
      var query = normalize(input.value);
      var cat = category ? category.value : '';
      cards.forEach(function (card) {
        var matchesText = !query || cardText(card).indexOf(query) !== -1;
        var matchesCategory = !cat || card.getAttribute('data-category') === cat;
        card.classList.toggle('hidden-card', !(matchesText && matchesCategory));
      });
    }

    input.addEventListener('input', apply);
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        apply();
      }
    });
    if (button) {
      button.addEventListener('click', apply);
    }
    if (category) {
      category.addEventListener('change', apply);
    }
    apply();
  }

  function setupPlayers() {
    document.querySelectorAll('.video-player').forEach(function (shell) {
      var video = shell.querySelector('video');
      var cover = shell.querySelector('.player-cover');
      var url = shell.getAttribute('data-m3u8');
      var hls = null;
      var started = false;

      function start() {
        if (!video || !url) {
          return;
        }
        if (!started) {
          if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = url;
          } else if (window.Hls && window.Hls.isSupported()) {
            hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
            hls.loadSource(url);
            hls.attachMedia(video);
          } else {
            video.src = url;
          }
          started = true;
        }
        shell.classList.add('is-playing');
        var playResult = video.play();
        if (playResult && typeof playResult.catch === 'function') {
          playResult.catch(function () {});
        }
      }

      if (cover) {
        cover.addEventListener('click', start);
      }
      if (video) {
        video.addEventListener('click', function () {
          if (!started || video.paused) {
            start();
          }
        });
      }
      window.addEventListener('beforeunload', function () {
        if (hls && typeof hls.destroy === 'function') {
          hls.destroy();
        }
      });
    });
  }

  ready(function () {
    setupMenu();
    setupHeaderSearch();
    setupHero();
    setupLocalFilters();
    setupSearchPage();
    setupPlayers();
  });
})();
