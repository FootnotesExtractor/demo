// Read-only demo. Picks the book from ?book=<slug>, answers the viewer's API reads from that
// book's recorded data (books/<slug>/api.json) and refuses every change. Loaded before any
// other script on the page; the viewer reads the document id from DEMO_DOC.
(function () {
    'use strict';
    var manifest = JSON.parse(document.getElementById('demo-books').textContent);
    var books = manifest.books;
    var wanted = new URLSearchParams(location.search).get('book');
    var book = books.filter(function (b) { return b.slug === wanted; })[0] ||
               books.filter(function (b) { return b.slug === manifest['default']; })[0] || books[0];
    window.DEMO_BOOKS = books;
    window.DEMO_BOOK = book;
    window.DEMO_DOC = book.slug;

    // Open on the page given as #page=N, else where this browser left the book, else on
    // the page with the most references.
    try {
        var key = 'footnoteViewerLastPage:' + book.slug;
        var m = /page=(\d+)/.exec(location.hash);
        if (m) localStorage.setItem(key, m[1]);
        else if (!localStorage.getItem(key)) localStorage.setItem(key, String(book.startPage || 1));
    } catch (e) { /* storage blocked: the viewer opens on page 1 */ }

    function reply(status, body) {
        return new Response(body, { status: status, headers: { 'Content-Type': 'application/json' } });
    }

    var realFetch = window.fetch.bind(window);
    var recorded = null;
    function data() {
        if (!recorded) {
            recorded = realFetch('books/' + encodeURIComponent(book.slug) + '/api.json')
                .then(function (r) { return r.json(); });
        }
        return recorded;
    }
    data();

    window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || String(input);
        var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (url.charAt(0) !== '/' || url.charAt(1) === '/') return realFetch(input, init);
        if (method !== 'GET') {
            return Promise.resolve(reply(403, JSON.stringify({ error: 'This is a read-only demo: changes are not saved.' })));
        }
        var u = new URL(url, 'http://demo.invalid');
        var key = u.pathname + u.search;
        return data().then(function (api) {
            var hit = api[key];
            if (hit) return reply(hit.status, hit.body);
            if (window.console) console.info('[demo] not recorded:', key);
            return reply(404, JSON.stringify({ error: 'Not available in the demo' }));
        });
    };
})();
