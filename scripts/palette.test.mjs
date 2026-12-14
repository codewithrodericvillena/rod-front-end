// Run: node --test scripts/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contrast, INK, NIGHT, palette, SOFT } from './palette.mjs';

test('contrast matches known values', () => {
    assert.equal(contrast('#000000', '#ffffff'), 21);
    assert.equal(contrast('#2c3e50', '#ffffff').toFixed(1), '11.0');
});

test('every shade is readable, even for very light and very dark base colors', () => {
    for (const base of ['#2980b9', '#f1c40f', '#1abc9c', '#2c3e50', '#c0392b', '#ffffff', '#000000', '#808080', '#ffff00']) {
        const p = palette(base);
        const pairs = {
            'strong on white': [p.strong, '#ffffff'],
            'strong on soft': [p.strong, SOFT],
            'button text': [p['on-primary'], p.primary],
            'button text on hover': [p['on-primary'], p['primary-hover']],
            'dark mode link': [p['night-strong'], NIGHT],
            'dark mode button text': [NIGHT, p['night-strong']],
            'dark mode button text on hover': [NIGHT, p['night-hover']],
            'white on brand': ['#ffffff', p.brand],
        };
        for (const [name, [a, b]] of Object.entries(pairs)) assert.ok(contrast(a, b) >= 4.5, `${base}: ${name} is ${contrast(a, b).toFixed(2)}`);
    }
    assert.ok(contrast(INK, SOFT) >= 4.5);
});
