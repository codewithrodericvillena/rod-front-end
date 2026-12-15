// Measures the open page against the rod-front-end rules.
// Paste into the browser console (or run it with a browser tool) at each screen width.
(() => {
    const issues = [];
    const describe = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}` : ''} "${(el.textContent || el.alt || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
    const add = (rule, el, found) => issues.push({ rule, found, element: el ? describe(el) : '' });
    const visible = (el) => {
        const box = el.getBoundingClientRect();
        return box.width > 1 && box.height > 1 && el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    };
    const all = (selector) => [...document.querySelectorAll(selector)].filter(visible);

    // --- color helpers ---
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgba = (color) => {
        canvas.clearRect(0, 0, 1, 1);
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
        return [r, g, b, a / 255];
    };
    const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
    const luminance = (c) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => {
        const v = c[i] / 255;
        return sum + k * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    }, 0);
    const contrast = (a, b) => {
        const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
    };
    // Returns null when the text sits on an image, which only a person can judge.
    const backgroundOf = (el) => {
        const layers = [];
        for (let node = el; node; node = node.parentElement) {
            const style = getComputedStyle(node);
            const color = rgba(style.backgroundColor);
            if (color[3] > 0) layers.push(color);
            if (color[3] === 1) break;
            if (style.backgroundImage !== 'none' || node.classList.contains('rod-hero')) return null;
        }
        return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255, 1]);
    };

    // --- text ---
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const textElements = new Set();
    while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement;
        if (walker.currentNode.data.trim() && !parent.closest('script, style, noscript') && visible(parent)) textElements.add(parent);
    }
    const families = new Set();
    const onImage = [];
    for (const el of textElements) {
        const style = getComputedStyle(el);
        const size = parseFloat(style.fontSize);
        if (!el.closest('code, pre, kbd')) families.add(style.fontFamily.split(',')[0].replace(/["']/g, ''));
        if (size < 15) add('Text is at least 15px', el, `${size}px`);

        const color = rgba(style.color);
        if (color[0] + color[1] + color[2] === 0) add('Never pure black', el, 'text color');
        const background = backgroundOf(el);
        if (!background) {
            onImage.push(describe(el));
        } else if (!el.closest(':disabled, .disabled')) {
            const large = size >= 24 || (size >= 18.66 && style.fontWeight >= 700);
            const ratio = contrast(over(color, background), background);
            if (ratio < (large ? 3 : 4.5)) add(`Contrast is at least ${large ? 3 : 4.5}:1`, el, `${ratio.toFixed(2)}:1`);
        }
    }
    if (families.size > 1) add('Only one typeface', null, [...families].join(', '));

    for (const el of all('p, li, dd, blockquote')) {
        const text = el.textContent.trim().replace(/\s+/g, ' ');
        const range = document.createRange();
        range.selectNodeContents(el);
        const lines = new Set([...range.getClientRects()].map((box) => Math.round(box.bottom / 4))).size;
        if (lines < 3 || el.querySelector('p, ul, ol, div')) continue;
        const perLine = Math.round(text.length / (lines - 0.5)); // the last line is about half full
        if (perLine > 90) add('45 to 90 characters per line', el, `about ${perLine}`);
        if (perLine < 45 && text.length > 300 && innerWidth >= 576) // phones cannot reach 45 at a readable size
             add('45 to 90 characters per line', el, `about ${perLine}`);
        const spacing = parseFloat(getComputedStyle(el).lineHeight) / parseFloat(getComputedStyle(el).fontSize);
        if (spacing < 1.195 || spacing > 1.505) add('Line spacing is 120-150%', el, `${Math.round(spacing * 100)}%`);
    }

    // --- layout ---
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > width) {
        const wide = all('body *').filter((el) => el.getBoundingClientRect().right > width + 1).slice(0, 3);
        add('No sideways scrolling', wide[0] ?? null, `${document.documentElement.scrollWidth}px wide on a ${width}px screen`);
    }
    for (const el of all('button, .btn, .nav-link, input:not([type=checkbox], [type=radio], [type=hidden], [type=range]), select, textarea')) {
        const { width: w, height: h } = el.getBoundingClientRect();
        if (h < 43.5 || w < 43.5) add('Touch targets are at least 44px', el, `${Math.round(w)}x${Math.round(h)}`);
    }

    // --- images, icons, forms, headings ---
    for (const img of document.querySelectorAll('img')) {
        if (!img.hasAttribute('alt')) add('Images have alt text', img, img.src);
        // An image placed over its parent (a background, or next/image with fill) takes no space, so it cannot shift the page.
        const inFlow = !['absolute', 'fixed'].includes(getComputedStyle(img).position);
        if (inFlow && (!img.hasAttribute('width') || !img.hasAttribute('height'))) add('Images have width and height', img, img.src);
        if (img.complete && img.naturalWidth === 0) add('No broken images', img, img.src);
    }
    for (const el of document.querySelectorAll('a, button')) {
        const name = el.textContent.trim() || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.title || [...el.querySelectorAll('img')].some((i) => i.alt);
        if (!name) add('Icon-only buttons and links have a name', el, 'no label');
    }
    for (const el of document.querySelectorAll('input:not([type=hidden], [type=submit], [type=button]), select, textarea')) {
        if (!el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')) add('Form fields have a label', el, el.name);
    }
    const headings = all('h1, h2, h3, h4, h5, h6');
    const h1 = headings.filter((h) => h.tagName === 'H1').length;
    if (h1 !== 1) add('Exactly one h1', null, `${h1} found`);
    headings.forEach((h, i) => {
        if (i && h.tagName[1] - headings[i - 1].tagName[1] > 1) add('Heading levels are not skipped', h, `${headings[i - 1].tagName} then ${h.tagName}`);
    });

    // --- everything is served from the project ---
    const local = ['localhost', '127.0.0.1', '[::1]', location.hostname];
    for (const el of document.querySelectorAll('link[rel=stylesheet], script[src]')) {
        const url = new URL(el.href || el.src);
        if (!local.includes(url.hostname)) add('No CDN files', null, url.href);
    }

    return { width, problems: issues.length, issues, checkByEye: { textOnImages: onImage } };
})();
