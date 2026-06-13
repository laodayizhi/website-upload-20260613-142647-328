(function () {
    var data = window.MOVIE_INDEX || [];
    var input = document.querySelector('[data-search-input]');
    var form = document.querySelector('[data-search-form]');
    var status = document.querySelector('[data-search-status]');
    var results = document.querySelector('[data-search-results]');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var activeFilter = 'all';

    if (!input || !results || !status) {
        return;
    }

    var params = new URLSearchParams(window.location.search);
    var firstQuery = params.get('q') || '';
    input.value = firstQuery;

    function normalize(value) {
        return String(value || '').toLowerCase();
    }

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function matchesFilter(movie) {
        if (activeFilter === 'all') {
            return true;
        }

        var bundle = [
            movie.title,
            movie.region,
            movie.type,
            movie.genre,
            movie.oneLine,
            (movie.tags || []).join(' ')
        ].join(' ');

        return bundle.indexOf(activeFilter) !== -1;
    }

    function card(movie) {
        return [
            '<article class="movie-card">',
            '    <a class="movie-cover" href="' + escapeHtml(movie.href) + '">',
            '        <img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
            '        <span class="card-badge">' + escapeHtml(movie.region) + '</span>',
            '    </a>',
            '    <div class="movie-card-body">',
            '        <h3><a href="' + escapeHtml(movie.href) + '">' + escapeHtml(movie.title) + '</a></h3>',
            '        <p>' + escapeHtml(movie.oneLine) + '</p>',
            '        <div class="movie-meta">',
            '            <span>' + escapeHtml(movie.year) + '</span>',
            '            <span>' + escapeHtml(movie.type) + '</span>',
            '            <span>' + escapeHtml(movie.genre) + '</span>',
            '        </div>',
            '    </div>',
            '</article>'
        ].join('');
    }

    function render() {
        var query = normalize(input.value.trim());
        var tokens = query.split(/\s+/).filter(Boolean);

        if (!tokens.length && activeFilter === 'all') {
            results.innerHTML = '';
            status.textContent = '输入关键词即可开始查找影片。';
            return;
        }

        var matched = data.filter(function (movie) {
            if (!matchesFilter(movie)) {
                return false;
            }

            if (!tokens.length) {
                return true;
            }

            var bundle = normalize([
                movie.title,
                movie.region,
                movie.type,
                movie.year,
                movie.genre,
                movie.oneLine,
                (movie.tags || []).join(' ')
            ].join(' '));

            return tokens.every(function (token) {
                return bundle.indexOf(token) !== -1;
            });
        }).slice(0, 160);

        if (!matched.length) {
            results.innerHTML = '';
            status.textContent = '没有找到相关影片。';
            return;
        }

        status.textContent = '为你找到以下相关影片。';
        results.innerHTML = matched.map(card).join('');
    }

    if (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var params = new URLSearchParams(window.location.search);
            var value = input.value.trim();

            if (value) {
                params.set('q', value);
            } else {
                params.delete('q');
            }

            var nextUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '');
            window.history.replaceState(null, '', nextUrl);
            render();
        });
    }

    input.addEventListener('input', render);

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            activeFilter = tab.getAttribute('data-filter') || 'all';
            tabs.forEach(function (item) {
                item.classList.toggle('active', item === tab);
            });
            render();
        });
    });

    render();
}());
