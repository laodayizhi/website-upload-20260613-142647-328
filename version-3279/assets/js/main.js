(function () {
  var body = document.body;
  var menuButton = document.querySelector('.mobile-menu-button');

  if (menuButton) {
    menuButton.addEventListener('click', function () {
      body.classList.toggle('is-menu-open');
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
  var activeSlide = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    activeSlide = (index + slides.length) % slides.length;

    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('is-active', slideIndex === activeSlide);
    });

    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('is-active', dotIndex === activeSlide);
    });
  }

  dots.forEach(function (dot, index) {
    dot.addEventListener('click', function () {
      showSlide(index);
    });
  });

  if (slides.length) {
    showSlide(0);
    window.setInterval(function () {
      showSlide(activeSlide + 1);
    }, 5200);
  }

  var filterInput = document.querySelector('[data-filter-input]');
  var sortSelect = document.querySelector('[data-sort-select]');
  var filterGrid = document.querySelector('[data-filter-grid]');
  var emptyBox = document.querySelector('[data-filter-empty]');

  function normalizeText(value) {
    return String(value || '').toLowerCase().trim();
  }

  function applyFilter() {
    if (!filterGrid) {
      return;
    }

    var keyword = normalizeText(filterInput ? filterInput.value : '');
    var cards = Array.prototype.slice.call(filterGrid.querySelectorAll('.movie-card, .ranking-item'));
    var visibleCount = 0;

    cards.forEach(function (card) {
      var text = normalizeText([
        card.getAttribute('data-title'),
        card.getAttribute('data-year'),
        card.getAttribute('data-genre'),
        card.getAttribute('data-category')
      ].join(' '));
      var matched = !keyword || text.indexOf(keyword) !== -1;
      card.style.display = matched ? '' : 'none';
      if (matched) {
        visibleCount += 1;
      }
    });

    if (sortSelect) {
      var mode = sortSelect.value;
      var sortedCards = cards.slice().sort(function (a, b) {
        if (mode === 'plays') {
          return Number(b.getAttribute('data-plays') || 0) - Number(a.getAttribute('data-plays') || 0);
        }

        if (mode === 'likes') {
          return Number(b.getAttribute('data-likes') || 0) - Number(a.getAttribute('data-likes') || 0);
        }

        return Number(b.getAttribute('data-year') || 0) - Number(a.getAttribute('data-year') || 0);
      });

      sortedCards.forEach(function (card) {
        filterGrid.appendChild(card);
      });
    }

    if (emptyBox) {
      emptyBox.style.display = visibleCount ? 'none' : 'block';
    }
  }

  if (filterInput) {
    filterInput.addEventListener('input', applyFilter);
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', applyFilter);
  }

  applyFilter();

  var searchPage = document.querySelector('[data-search-page]');

  if (searchPage && window.MovieCatalog) {
    var queryInput = searchPage.querySelector('[data-search-query]');
    var searchButton = searchPage.querySelector('[data-search-button]');
    var resultGrid = searchPage.querySelector('[data-search-results]');
    var resultTitle = searchPage.querySelector('[data-search-title]');
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q') || '';

    if (queryInput) {
      queryInput.value = initialQuery;
    }

    function createResultCard(item) {
      var article = document.createElement('article');
      article.className = 'movie-card';
      article.setAttribute('data-title', item.title);
      article.setAttribute('data-year', item.year);
      article.setAttribute('data-genre', item.genre);
      article.setAttribute('data-category', item.category);
      article.innerHTML = [
        '<a class="movie-card__poster" href="' + item.url + '">',
        '<img class="movie-card__image" src="' + item.cover + '" alt="' + item.title.replace(/"/g, '&quot;') + '" loading="lazy">',
        '<span class="movie-card__play">▶</span>',
        '</a>',
        '<div class="movie-card__body">',
        '<a class="movie-card__title" href="' + item.url + '">' + item.title + '</a>',
        '<div class="movie-card__meta">' + item.year + ' · ' + item.region + ' · ' + item.type + '</div>',
        '<p class="movie-card__text">' + item.oneLine + '</p>',
        '<div class="movie-card__tags"><span>' + item.category + '</span><span>' + item.genre + '</span></div>',
        '</div>'
      ].join('');
      return article;
    }

    function runSearch() {
      var keyword = normalizeText(queryInput ? queryInput.value : '');
      var results = window.MovieCatalog.filter(function (item) {
        if (!keyword) {
          return item.rank <= 60;
        }

        return normalizeText([
          item.title,
          item.year,
          item.region,
          item.type,
          item.genre,
          item.category,
          item.tags,
          item.oneLine
        ].join(' ')).indexOf(keyword) !== -1;
      }).slice(0, 120);

      if (resultTitle) {
        resultTitle.textContent = keyword ? '搜索结果：' + queryInput.value : '热门推荐';
      }

      if (resultGrid) {
        resultGrid.innerHTML = '';
        results.forEach(function (item) {
          resultGrid.appendChild(createResultCard(item));
        });
      }
    }

    if (searchButton) {
      searchButton.addEventListener('click', function () {
        runSearch();
      });
    }

    if (queryInput) {
      queryInput.addEventListener('input', runSearch);
      queryInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          runSearch();
        }
      });
    }

    runSearch();
  }
})();
