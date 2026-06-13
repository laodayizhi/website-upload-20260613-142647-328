(function () {
  'use strict';

  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function setupMobileNavigation() {
    var toggle = document.querySelector('.nav-toggle');
    var mobileNav = document.querySelector('.mobile-nav');

    if (!toggle || !mobileNav) {
      return;
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });
  }

  function setupHeroCarousel() {
    var carousel = document.querySelector('[data-hero-carousel]');

    if (!carousel) {
      return;
    }

    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('.hero-dot'));
    var prev = carousel.querySelector('[data-hero-prev]');
    var next = carousel.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function showSlide(nextIndex) {
      if (!slides.length) {
        return;
      }

      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function restart() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        showSlide(index + 1);
      }, 5600);
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showSlide(Number(dot.dataset.slide || 0));
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        showSlide(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        showSlide(index + 1);
        restart();
      });
    }

    restart();
  }

  function setupCategoryTools() {
    var panel = document.querySelector('[data-category-tools]');
    var grid = document.querySelector('[data-card-grid]');

    if (!panel || !grid) {
      return;
    }

    var searchInput = panel.querySelector('[data-card-search]');
    var sortSelect = panel.querySelector('[data-card-sort]');
    var countLabel = panel.querySelector('[data-visible-count]');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.movie-card'));
    var total = cards.length;

    function cardText(card) {
      return normalize([
        card.dataset.title,
        card.dataset.year,
        card.dataset.region,
        card.dataset.genre,
        card.textContent
      ].join(' '));
    }

    function sortCards(mode) {
      var sorted = cards.slice();

      sorted.sort(function (a, b) {
        if (mode === 'year-desc') {
          return Number(b.dataset.year || 0) - Number(a.dataset.year || 0);
        }

        if (mode === 'year-asc') {
          return Number(a.dataset.year || 0) - Number(b.dataset.year || 0);
        }

        if (mode === 'title') {
          return String(a.dataset.title || '').localeCompare(String(b.dataset.title || ''), 'zh-Hans-CN');
        }

        return cards.indexOf(a) - cards.indexOf(b);
      });

      sorted.forEach(function (card) {
        grid.appendChild(card);
      });
    }

    function apply() {
      var query = normalize(searchInput ? searchInput.value : '');
      var visible = 0;

      cards.forEach(function (card) {
        var matched = !query || cardText(card).indexOf(query) !== -1;
        card.hidden = !matched;
        if (matched) {
          visible += 1;
        }
      });

      if (countLabel) {
        countLabel.textContent = visible + ' / ' + total;
      }
    }

    if (searchInput) {
      searchInput.addEventListener('input', apply);
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        sortCards(sortSelect.value);
        apply();
      });
    }
  }

  function createResultCard(movie) {
    var tags = (movie.tags || []).slice(0, 3).map(function (tag) {
      return '<span>#' + escapeHtml(tag) + '</span>';
    }).join('');

    return [
      '<article class="movie-card">',
      '  <a class="poster-link" href="' + escapeHtml(movie.url) + '" aria-label="观看' + escapeHtml(movie.title) + '">',
      '    <span class="poster-frame">',
      '      <img class="poster-img" src="' + escapeHtml(movie.poster) + '" alt="' + escapeHtml(movie.title) + '封面" loading="lazy" onerror="this.onerror=null; this.classList.add(\'image-fallback\'); this.style.opacity=\'0\';">',
      '      <span class="poster-gradient"></span>',
      '      <span class="year-badge">' + escapeHtml(movie.year) + '</span>',
      '      <span class="play-chip">▶ 播放</span>',
      '    </span>',
      '  </a>',
      '  <div class="movie-card-body">',
      '    <div class="movie-meta-line"><span>' + escapeHtml(movie.type) + '</span><span>' + escapeHtml(movie.region) + '</span></div>',
      '    <h3><a href="' + escapeHtml(movie.url) + '">' + escapeHtml(movie.title) + '</a></h3>',
      '    <p class="movie-one-line">' + escapeHtml(movie.oneLine) + '</p>',
      '    <div class="tag-row">' + tags + '</div>',
      '  </div>',
      '</article>'
    ].join('');
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function setupSearchPage() {
    var form = document.querySelector('[data-search-form]');
    var input = document.querySelector('[data-search-input]');
    var results = document.querySelector('[data-search-results]');
    var count = document.querySelector('[data-search-count]');
    var title = document.querySelector('[data-search-title]');
    var movies = window.MOVIE_INDEX || [];

    if (!form || !input || !results || !movies.length) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var query = params.get('q') || '';

    input.value = query;

    function search(keyword) {
      var terms = normalize(keyword).split(/\s+/).filter(Boolean);

      if (!terms.length) {
        return movies.slice(0, 60);
      }

      return movies.filter(function (movie) {
        var haystack = normalize([
          movie.title,
          movie.year,
          movie.region,
          movie.type,
          movie.genre,
          movie.category,
          movie.oneLine,
          (movie.tags || []).join(' ')
        ].join(' '));

        return terms.every(function (term) {
          return haystack.indexOf(term) !== -1;
        });
      }).slice(0, 240);
    }

    function render(keyword) {
      var matched = search(keyword);
      results.innerHTML = matched.map(createResultCard).join('');

      if (count) {
        count.textContent = matched.length + ' 条';
      }

      if (title) {
        title.textContent = keyword ? '“' + keyword + '”的搜索结果' : '最新片库';
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var nextQuery = input.value.trim();
      var nextUrl = nextQuery ? 'search.html?q=' + encodeURIComponent(nextQuery) : 'search.html';
      window.history.pushState({}, '', nextUrl);
      render(nextQuery);
    });

    render(query);
  }

  function setupPlayers() {
    var players = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));

    players.forEach(function (player) {
      var button = player.querySelector('[data-play-button]');

      if (!button) {
        return;
      }

      button.addEventListener('click', function () {
        startPlayer(player);
      });
    });
  }

  function startPlayer(player) {
    var video = player.querySelector('video');
    var message = player.querySelector('[data-player-message]');

    if (!video) {
      return;
    }

    var hlsSource = video.dataset.hls;
    var mp4Source = video.dataset.mp4;
    player.classList.add('is-playing');

    function report(text) {
      if (message) {
        message.textContent = text || '';
      }
    }

    function playVideo() {
      var promise = video.play();

      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          report('浏览器阻止了自动播放，请再次点击播放器控制栏播放。');
        });
      }
    }

    if (window.Hls && window.Hls.isSupported() && hlsSource) {
      if (player._hlsInstance) {
        player._hlsInstance.destroy();
      }

      var hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: false
      });

      player._hlsInstance = hls;
      hls.loadSource(hlsSource);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
        report('HLS m3u8 片源已加载。');
        playVideo();
      });
      hls.on(window.Hls.Events.ERROR, function () {
        if (mp4Source && video.src !== mp4Source) {
          report('HLS 片源加载异常，已切换 MP4 备用片源。');
          video.src = mp4Source;
          playVideo();
        }
      });
      return;
    }

    if (hlsSource && video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = hlsSource;
      report('当前浏览器使用原生 HLS 播放。');
      playVideo();
      return;
    }

    if (mp4Source) {
      video.src = mp4Source;
      report('当前浏览器使用 MP4 备用片源播放。');
      playVideo();
      return;
    }

    report('未找到可播放片源。');
  }

  window.StaticMovieSite = {
    startPlayer: startPlayer
  };

  ready(function () {
    setupMobileNavigation();
    setupHeroCarousel();
    setupCategoryTools();
    setupSearchPage();
    setupPlayers();
  });
}());
