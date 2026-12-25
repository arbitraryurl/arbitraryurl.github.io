// main.js — what every page shares: the prev / random / next links in the
// header, and videos that only load when asked to. Layout is all in style.css.
(function () {
    // The works, newest first: page name and title, in the same order as the
    // tiles in index.html.
    const works = [
        ['darkcurrent', 'Dark Current'],
        ['grassland', 'Remanence of a Grassland'],
        ['teeth', 'I Often Dream Of My Teeth Falling Out'],
        ['pollen', 'Electrostatic Pollen'],
        ['decay', 'DECAY'],
        ['rng', '43% Random'],
        ['stop', "I Can't Stop"],
        ['amp', 'L94 Headphone Amp'],
        ['reason', 'S. Podophyllum'],
    ];
    const n = works.length;

    // The site's top folder, worked out from this script's own address, so links
    // come out right from any page: the index, /pages/, or a 404 at any depth.
    const root = new URL('..', document.currentScript.src);
    const page = (i) => 'pages/' + works[i][0] + '.html';
    const url = (i) => new URL(page(i), root).href;

    // --- webring --------------------------------------------------------------
    // A 90s webring bar for the header. The works form the ring — prev/next step
    // to the neighbouring work and wrap around at the ends, random jumps to any
    // other work. The index, about and privacy pages sit outside it (here is -1),
    // so from there next is the newest work and prev the oldest.
    const name = location.pathname.split('/').pop().replace(/\.html$/, '');
    const here = works.findIndex((w) => w[0] === name);
    const prev = here < 0 ? n - 1 : (here - 1 + n) % n;
    const next = here < 0 ? 0 : (here + 1) % n;
    let pick = Math.floor(Math.random() * (here < 0 ? n : n - 1));
    if (here >= 0 && pick >= here) pick++;   // any work but this one

    const ring = document.createElement('nav');
    ring.setAttribute('aria-label', 'Works');

    function addLink(label, i, tip) {
        // spaced like [About]&nbsp;&nbsp;[Home], and kept on one line
        if (ring.firstChild) ring.append('\u00a0\u00a0');
        const a = document.createElement('a');
        a.textContent = label;
        a.href = url(i);
        if (tip) a.title = tip;
        ring.append(a);
        return a;
    }

    addLink('[<< prev]', prev, works[prev][1]);
    const random = addLink('[random]', pick);   // no tooltip: keep it a surprise
    addLink('[next >>]', next, works[next][1]);
    document.getElementById('head').prepend(ring);

    // [random] draws again every time the pointer moves onto it, never landing on
    // this page or where it just was, so each hover shows a new destination; on
    // the index, the tile it lands on lights up (hover colours are in style.css)
    let litTile = null;

    function lightRandom(on) {
        if (litTile) litTile.classList.remove('lit');
        litTile = on ? document.querySelector('#gallery > a[href="' + page(pick) + '"]') : null;
        if (litTile) litTile.classList.add('lit');
    }

    random.addEventListener('mouseenter', () => {
        let i;
        do { i = Math.floor(Math.random() * n); } while (i === here || i === pick);
        pick = i;
        random.href = url(pick);
        lightRandom(true);
    });
    random.addEventListener('mouseleave', () => lightRandom(false));

    // coming back to the page after following [random] never fires mouseleave
    window.addEventListener('pageshow', () => lightRandom(false));

    // --- videos ---------------------------------------------------------------
    // A video is a still that links to its Vimeo player, so nothing is fetched
    // from Vimeo, and no cookies are set, until someone asks to watch. A click
    // puts the player where the still was; without this script, the link opens
    // the player on its own page.
    for (const still of document.querySelectorAll('a.video')) {
        still.addEventListener('click', (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;   // new tab, download...
            e.preventDefault();
            const player = document.createElement('iframe');
            player.className = still.className;
            player.style.aspectRatio = still.style.aspectRatio;
            player.src = still.href;
            player.title = still.querySelector('img').alt;
            player.allow = 'autoplay; fullscreen; picture-in-picture';
            player.referrerPolicy = 'strict-origin-when-cross-origin';
            still.replaceWith(player);
            player.focus();
        });
    }
})();
