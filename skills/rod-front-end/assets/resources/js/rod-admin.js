// Behaviour of the <x-rod.admin.*> components. Every page still works without it, except the pop-ups.
import { Modal } from 'bootstrap';

const root = document.documentElement;
const remember = (name, value) => { document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`; };

// Dark mode: the person's choice, or the system setting on the first visit.
const theme = document.querySelector('[data-rod-theme]');
const setTheme = (dark) => {
    root.dataset.bsTheme = dark ? 'dark' : 'light';
    theme?.setAttribute('aria-pressed', String(dark));
    remember('rod_theme', root.dataset.bsTheme);
};
if (!/(^|; )rod_theme=/.test(document.cookie)) setTheme(matchMedia('(prefers-color-scheme: dark)').matches);
theme?.addEventListener('click', () => setTheme(root.dataset.bsTheme !== 'dark'));

document.querySelectorAll('[data-rod-density-toggle]').forEach((button) => button.addEventListener('click', () => {
    root.dataset.rodDensity = root.dataset.rodDensity === 'compact' ? 'comfortable' : 'compact';
    remember('rod_density', root.dataset.rodDensity);
}));

// Column names for the phone layout of tables.
document.querySelectorAll('.rod-table-stack').forEach((table) => {
    const names = [...table.tHead.rows[0].cells].map((cell) => cell.textContent.trim());
    for (const row of table.tBodies[0].rows) {
        [...row.cells].forEach((cell, i) => {
            if (cell.tagName === 'TD' && names[i] && !cell.matches('.rod-tick, :has(.btn)')) cell.dataset.label ??= names[i];
        });
    }
});

// Ticking rows shows the actions for all of them.
document.querySelectorAll('[data-rod-bulk]').forEach((bar) => {
    const ticks = [...document.querySelectorAll(`input[name="ids[]"][form="${bar.id}"]`)];
    const all = document.querySelector(`[data-rod-all="${bar.id}"]`);
    const update = () => {
        const count = ticks.filter((tick) => tick.checked).length;
        bar.hidden = count === 0;
        bar.querySelector('[data-rod-count]').textContent = count;
        if (all) {
            all.checked = count > 0 && count === ticks.length;
            all.indeterminate = count > 0 && count < ticks.length;
        }
    };
    const set = (checked) => { ticks.forEach((tick) => { tick.checked = checked; }); update(); };
    ticks.forEach((tick) => tick.addEventListener('change', update));
    all?.addEventListener('change', () => set(all.checked));
    bar.querySelector('[data-rod-clear]').addEventListener('click', () => set(false));
    addEventListener('pageshow', update);
});

// Ask first (data-confirm on the form or the pressed button), then send once. The server still checks both.
const confirmBox = document.getElementById('rod-confirm');
let asked = null;
confirmBox?.querySelector('[data-rod-yes]').addEventListener('click', () => {
    Modal.getOrCreateInstance(confirmBox).hide();
    asked.form.dataset.confirmed = '1';
    asked.form.requestSubmit(asked.button);
});
document.addEventListener('submit', (event) => {
    const form = event.target;
    const button = event.submitter;
    // The attribute, not form.method: a field named "method" would hide the property.
    if (event.defaultPrevented || form.getAttribute('method')?.toLowerCase() !== 'post') return;
    if (form.dataset.sending) return event.preventDefault();

    const question = button?.dataset.confirm ?? form.dataset.confirm;
    if (question && confirmBox && !form.dataset.confirmed) {
        event.preventDefault();
        asked = { form, button };
        confirmBox.querySelector('#rod-confirm-text').textContent = question;
        confirmBox.querySelector('[data-rod-yes]').textContent = button?.dataset.confirmButton ?? form.dataset.confirmButton ?? 'Yes';
        return Modal.getOrCreateInstance(confirmBox).show();
    }
    delete form.dataset.confirmed;
    form.dataset.sending = '1';
    button?.classList.add('disabled');
    button?.insertAdjacentHTML('afterbegin', '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>');
});
// Coming back with the browser's Back button must not leave the form stuck.
addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    document.querySelectorAll('form[data-sending]').forEach((form) => {
        delete form.dataset.sending;
        form.querySelectorAll('.btn.disabled').forEach((button) => {
            button.classList.remove('disabled');
            button.querySelector('.spinner-border')?.remove();
        });
    });
});

// Quick search over the menu. Enter opens the first result, or the full search when there is one.
const searchBox = document.getElementById('rod-search');
if (searchBox) {
    const form = searchBox.querySelector('[data-rod-search]');
    const input = form.querySelector('input');
    const list = form.querySelector('[data-rod-results]');
    const pages = [...document.querySelectorAll('.rod-side-link')].map((link) => ({
        text: link.querySelector('span').textContent.trim(), icon: link.querySelector('i').className, href: link.href,
    }));
    const links = () => [...list.querySelectorAll('a')];
    const draw = () => {
        const text = input.value.trim();
        const found = pages.filter((page) => page.text.toLowerCase().includes(text.toLowerCase()));
        if (form.dataset.full !== undefined && text) {
            found.push({ text: `Find “${text}” in all records`, icon: 'bi bi-search', href: `${form.action}?q=${encodeURIComponent(text)}` });
        }
        list.replaceChildren(...found.map(({ text: name, icon, href }) => {
            const link = Object.assign(document.createElement('a'), { href });
            link.append(Object.assign(document.createElement('i'), { className: icon, ariaHidden: 'true' }), name);
            return link;
        }));
        if (!found.length) list.append(Object.assign(document.createElement('p'), { className: 'm-2', textContent: 'No page with that name.' }));
    };
    input.addEventListener('input', draw);
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        links()[0]?.click();
    });
    form.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
        event.preventDefault();
        const places = [input, ...links()];
        places[(places.indexOf(document.activeElement) + (event.key === 'ArrowDown' ? 1 : -1) + places.length) % places.length].focus();
    });
    searchBox.addEventListener('show.bs.modal', () => { input.value = ''; draw(); });
    searchBox.addEventListener('shown.bs.modal', () => input.focus());
    addEventListener('keydown', (event) => {
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
        event.preventDefault();
        Modal.getOrCreateInstance(searchBox).toggle();
    });
}
