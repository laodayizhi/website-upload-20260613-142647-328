(function () {
    function ready(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function initMenu() {
        var button = document.querySelector("[data-menu-toggle]");
        var nav = document.querySelector("[data-mobile-nav]");
        if (!button || !nav) {
            return;
        }
        button.addEventListener("click", function () {
            nav.classList.toggle("open");
        });
    }

    function initHero() {
        var hero = document.querySelector("[data-hero]");
        if (!hero) {
            return;
        }
        var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-slide]"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
        if (!slides.length) {
            return;
        }
        var index = 0;
        var timer = null;
        function show(next) {
            index = (next + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle("active", i === index);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("active", i === index);
            });
        }
        function start() {
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5000);
        }
        function restart() {
            window.clearInterval(timer);
            start();
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener("click", function () {
                show(i);
                restart();
            });
        });
        show(0);
        start();
    }

    function initFilters() {
        var panels = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
        panels.forEach(function (panel) {
            var scope = panel.parentElement;
            var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card"));
            var search = panel.querySelector("[data-search]");
            var year = panel.querySelector("[data-year]");
            var type = panel.querySelector("[data-type]");
            var region = panel.querySelector("[data-region]");
            var params = new URLSearchParams(window.location.search);
            if (search && params.get("q")) {
                search.value = params.get("q");
            }
            function valueOf(input) {
                return input ? input.value.trim().toLowerCase() : "";
            }
            function match(card, query, yearValue, typeValue, regionValue) {
                var text = [
                    card.dataset.title,
                    card.dataset.region,
                    card.dataset.type,
                    card.dataset.year,
                    card.dataset.tags,
                    card.dataset.genre
                ].join(" ").toLowerCase();
                if (query && text.indexOf(query) === -1) {
                    return false;
                }
                if (yearValue && String(card.dataset.year || "").indexOf(yearValue) === -1) {
                    return false;
                }
                if (typeValue && String(card.dataset.type || "").toLowerCase().indexOf(typeValue) === -1) {
                    return false;
                }
                if (regionValue && String(card.dataset.region || "").toLowerCase().indexOf(regionValue) === -1) {
                    return false;
                }
                return true;
            }
            function apply() {
                var query = valueOf(search);
                var yearValue = valueOf(year);
                var typeValue = valueOf(type);
                var regionValue = valueOf(region);
                cards.forEach(function (card) {
                    card.classList.toggle("is-hidden", !match(card, query, yearValue, typeValue, regionValue));
                });
            }
            [search, year, type, region].forEach(function (input) {
                if (input) {
                    input.addEventListener("input", apply);
                    input.addEventListener("change", apply);
                }
            });
            apply();
        });
    }

    function initPlayer(stream) {
        ready(function () {
            var video = document.getElementById("movie-video");
            var cover = document.getElementById("play-cover");
            if (!video || !stream) {
                return;
            }
            var attached = false;
            var hls = null;
            function attach() {
                if (attached) {
                    return;
                }
                if (video.canPlayType("application/vnd.apple.mpegurl")) {
                    video.src = stream;
                } else if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        maxBufferLength: 60,
                        backBufferLength: 30,
                        enableWorker: true
                    });
                    hls.loadSource(stream);
                    hls.attachMedia(video);
                } else {
                    video.src = stream;
                }
                attached = true;
            }
            function play() {
                attach();
                if (cover) {
                    cover.classList.add("is-hidden");
                }
                var action = video.play();
                if (action && typeof action.catch === "function") {
                    action.catch(function () {
                        if (cover) {
                            cover.classList.remove("is-hidden");
                        }
                    });
                }
            }
            if (cover) {
                cover.addEventListener("click", play);
            }
            video.addEventListener("play", function () {
                if (cover) {
                    cover.classList.add("is-hidden");
                }
            });
            video.addEventListener("click", function () {
                if (video.paused) {
                    play();
                }
            });
            window.addEventListener("beforeunload", function () {
                if (hls) {
                    hls.destroy();
                }
            });
        });
    }

    window.MovieSite = {
        initPlayer: initPlayer
    };

    ready(function () {
        initMenu();
        initHero();
        initFilters();
    });
})();
