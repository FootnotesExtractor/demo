// Read-only demo: answers the viewer's API reads from the data recorded for this book
// and refuses every change. Loaded before any other script on a frozen viewer page.
(function () {
    'use strict';
    var data = JSON.parse(document.getElementById('demo-data').textContent);
    var api = data.api;

    // Open on the page given as #page=N, else on the book's first page with footnotes.
    try {
        var key = 'footnoteViewerLastPage:' + data.doc;
        var m = /page=(\d+)/.exec(location.hash);
        if (m) localStorage.setItem(key, m[1]);
        else if (!localStorage.getItem(key)) localStorage.setItem(key, String(data.startPage || 1));
    } catch (e) { /* storage blocked: the viewer opens on page 1 */ }

    function reply(status, body) {
        return Promise.resolve(new Response(body, {
            status: status, headers: { 'Content-Type': 'application/json' }
        }));
    }

    var realFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url) || String(input);
        var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (url.charAt(0) !== '/' || url.charAt(1) === '/') return realFetch(input, init);
        if (method !== 'GET') {
            return reply(403, JSON.stringify({ error: 'This is a read-only demo: changes are not saved.' }));
        }
        var u = new URL(url, 'http://demo.invalid');
        var hit = api[u.pathname + u.search];
        if (hit) return reply(hit.status, hit.body);
        if (window.console) console.info('[demo] not recorded:', u.pathname + u.search);
        return reply(404, JSON.stringify({ error: 'Not available in the demo' }));
    };
})();
