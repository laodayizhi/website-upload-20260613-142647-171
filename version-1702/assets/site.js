(function () {
    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    function text(value) {
        return String(value || "").replace(/[&<>'"]/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                "'": "&#39;",
                "\"": "&quot;"
            }[char];
        });
    }

    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    function makeCard(movie) {
        var tags = Array.isArray(movie.tags) ? movie.tags.slice(0, 4) : [];
        var tagHtml = tags.map(function (tag) {
            return "<span>" + text(tag) + "</span>";
        }).join("");
        return "<a class=\"movie-card\" href=\"" + text(movie.url) + "\">" +
            "<span class=\"poster-wrap\">" +
            "<img src=\"" + text(movie.cover) + "\" alt=\"" + text(movie.title) + "\" loading=\"lazy\">" +
            "<span class=\"poster-shade\"></span>" +
            "<span class=\"poster-year\">" + text(movie.year) + "</span>" +
            "<span class=\"poster-channel\">" + text(movie.channel) + "</span>" +
            "</span>" +
            "<span class=\"movie-body\">" +
            "<strong>" + text(movie.title) + "</strong>" +
            "<span class=\"movie-meta\">" + text(movie.region) + " · " + text(movie.type) + " · " + text(movie.genre) + "</span>" +
            "<span class=\"movie-desc\">" + text(movie.oneLine) + "</span>" +
            "<span class=\"tag-row\">" + tagHtml + "</span>" +
            "</span>" +
            "</a>";
    }

    ready(function () {
        var toggle = document.querySelector("[data-menu-toggle]");
        var mobileNav = document.querySelector("[data-mobile-nav]");
        if (toggle && mobileNav) {
            toggle.addEventListener("click", function () {
                mobileNav.classList.toggle("is-open");
            });
        }

        document.querySelectorAll("[data-search-form]").forEach(function (form) {
            form.addEventListener("submit", function (event) {
                var input = form.querySelector("input[name='q']");
                var query = input ? input.value.trim() : "";
                if (!query) {
                    event.preventDefault();
                    return;
                }
                event.preventDefault();
                window.location.href = "search.html?q=" + encodeURIComponent(query);
            });
        });

        var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
        var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
        var current = 0;
        function showSlide(index) {
            if (!slides.length) {
                return;
            }
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle("is-active", i === current);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("is-active", i === current);
            });
        }
        dots.forEach(function (dot, i) {
            dot.addEventListener("click", function () {
                showSlide(i);
            });
        });
        if (slides.length > 1) {
            window.setInterval(function () {
                showSlide(current + 1);
            }, 5200);
        }

        document.querySelectorAll("[data-filter-input]").forEach(function (input) {
            var scope = input.closest("main") || document;
            var cards = Array.prototype.slice.call(scope.querySelectorAll("[data-movie-card]"));
            var empty = scope.querySelector("[data-filter-empty]");
            input.addEventListener("input", function () {
                var query = normalize(input.value);
                var visible = 0;
                cards.forEach(function (card) {
                    var haystack = normalize([
                        card.getAttribute("data-title"),
                        card.getAttribute("data-tags"),
                        card.getAttribute("data-region"),
                        card.getAttribute("data-year"),
                        card.textContent
                    ].join(" "));
                    var matched = !query || haystack.indexOf(query) !== -1;
                    card.style.display = matched ? "" : "none";
                    if (matched) {
                        visible += 1;
                    }
                });
                if (empty) {
                    empty.classList.toggle("is-visible", visible === 0);
                }
            });
        });

        var searchPage = document.querySelector("[data-search-page]");
        if (searchPage && Array.isArray(window.SEARCH_INDEX)) {
            var params = new URLSearchParams(window.location.search);
            var queryValue = params.get("q") || "";
            var input = searchPage.querySelector("[data-search-input]");
            var results = searchPage.querySelector("[data-search-results]");
            var empty = searchPage.querySelector("[data-search-empty]");
            var title = searchPage.querySelector("[data-search-title]");
            if (input) {
                input.value = queryValue;
            }
            function render(query) {
                var term = normalize(query);
                if (!term) {
                    if (results) {
                        results.innerHTML = "";
                    }
                    if (empty) {
                        empty.textContent = "请输入关键词开始搜索";
                        empty.classList.add("is-visible");
                    }
                    if (title) {
                        title.textContent = "搜索结果";
                    }
                    return;
                }
                var matched = window.SEARCH_INDEX.filter(function (movie) {
                    var haystack = normalize([
                        movie.title,
                        movie.region,
                        movie.type,
                        movie.genre,
                        movie.year,
                        movie.oneLine,
                        Array.isArray(movie.tags) ? movie.tags.join(" ") : ""
                    ].join(" "));
                    return haystack.indexOf(term) !== -1;
                });
                if (title) {
                    title.textContent = "搜索：“" + query + "”";
                }
                if (results) {
                    results.innerHTML = matched.map(makeCard).join("");
                }
                if (empty) {
                    empty.textContent = "没有匹配的影片";
                    empty.classList.toggle("is-visible", matched.length === 0);
                }
            }
            render(queryValue);
        }
    });
}());
