// Book selector (top bar) and the "This book" profile (right pane) of the read-only demo.
// The book list and the open book come from demo-shim.js.
(function () {
    'use strict';
    var books = window.DEMO_BOOKS, book = window.DEMO_BOOK;
    if (!books || !book) return;

    function el(tag, cls, text) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    }

    document.title = book.title + ' · FootnotesExtractor demo';

    // Selector: every book with its year, authors, language and what is special about it.
    document.getElementById('demoBookLabel').textContent = book.year + ' · ' + book.title;
    var menu = document.getElementById('demoBookMenu');
    menu.appendChild(el('li', 'dropdown-header', books.length + ' openly licensed books, shown whole, ' +
                        'automatic output'));
    books.forEach(function (b) {
        var a = el('a', 'dropdown-item' + (b.slug === book.slug ? ' current' : ''));
        a.href = '?book=' + encodeURIComponent(b.slug);
        if (b.slug === book.slug) a.setAttribute('aria-current', 'page');
        var row = el('div', 'd-flex gap-2 align-items-start');
        row.appendChild(el('span', 'demo-year', b.year));
        var col = el('div');
        col.style.minWidth = '0';
        col.appendChild(el('div', 'fw-bold', b.title));
        col.appendChild(el('div', 'small text-muted', b.authors + ' · ' + b.language + ' · ' + b.pages + ' pages'));
        col.appendChild(el('div', 'small', b.note));
        row.appendChild(col);
        a.appendChild(row);
        var li = el('li');
        li.appendChild(a);
        menu.appendChild(li);
    });

    // Profile, in the viewer's panel style; folds to its title like the viewer's panels.
    var card = document.getElementById('demoProfile');
    var head = el('h6', 'mb-0 d-flex align-items-center gap-1');
    head.style.cssText = 'color:#000; font-weight:bold;';
    var icon = el('i', 'fas fa-book me-1');
    head.appendChild(icon);
    head.appendChild(document.createTextNode('This book'));
    var fold = el('button', 'btn btn-sm btn-link ms-auto p-0 text-secondary');
    fold.type = 'button';
    var chevron = el('i', 'fas fa-chevron-up');
    fold.appendChild(chevron);
    head.appendChild(fold);
    card.appendChild(head);

    var body = el('div', 'mt-2');
    var title = el('div', 'fw-bold', book.title);
    title.style.cssText = 'font-size:15px; line-height:1.3;';
    body.appendChild(title);
    body.appendChild(el('div', 'small text-muted', book.authors + ' · ' + book.publisher + ', ' + book.year));
    var chips = el('div', 'd-flex flex-wrap gap-1 mt-2');
    [book.year, book.language, book.license, book.pages + ' pages'].forEach(function (t) {
        chips.appendChild(el('span', 'demo-chip', t));
    });
    body.appendChild(chips);
    body.appendChild(el('div', 'small mt-2', book.note));

    var stats = el('div', 'demo-stats');
    [[book.footnotes, 'footnotes'], [book.references, 'references'], [book.parts, 'tagged parts'],
     [book.backrefs, 'ibid., op. cit.']].forEach(function (s) {
        var cell = el('div');
        cell.appendChild(el('b', null, String(s[0])));
        cell.appendChild(el('span', null, s[1]));
        stats.appendChild(cell);
    });
    body.appendChild(stats);

    var credit = el('div', 'small text-muted');
    credit.appendChild(document.createTextNode('Found automatically in the whole book, nothing corrected. '));
    if (book.source) {
        var src = el('a', null, 'Source');
        src.href = book.source;
        src.rel = 'noopener';
        credit.appendChild(src);
    } else {
        credit.appendChild(document.createTextNode('ISBN ' + book.isbn));
    }
    credit.appendChild(document.createTextNode(', ' + book.license + ', ' + book.changes + '.'));
    body.appendChild(credit);
    card.appendChild(body);

    var KEY = 'demoProfileFolded';
    function setFolded(folded) {
        body.style.display = folded ? 'none' : '';
        chevron.className = folded ? 'fas fa-chevron-down' : 'fas fa-chevron-up';
        fold.setAttribute('aria-expanded', String(!folded));
        fold.setAttribute('aria-label', folded ? 'Show the book profile' : 'Fold the book profile');
    }
    var folded = false;
    try { folded = localStorage.getItem(KEY) === '1'; } catch (e) { /* default open */ }
    setFolded(folded);
    fold.addEventListener('click', function () {
        folded = !folded;
        setFolded(folded);
        try { localStorage.setItem(KEY, folded ? '1' : '0'); } catch (e) { /* not kept */ }
    });
})();
