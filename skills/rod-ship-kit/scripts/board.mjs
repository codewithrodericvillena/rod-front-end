// Reads docs/ship/BOARD.md, the one place that says what is done and what is next.
//   Status: running
//   - [ ] T03 Stock movements | needs: T01, T02 | req: R04, R05 | tries: 1
// [ ] open, [x] done, [!] blocked
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const SHIP = 'docs/ship';

export function findProject(from) {
    for (let folder = resolve(from); ; folder = dirname(folder)) {
        if (existsSync(join(folder, SHIP, 'BOARD.md'))) return folder;
        if (dirname(folder) === folder) return null;
    }
}

export function parseBoard(text) {
    const value = (name) => text.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'mi'))?.[1].trim() ?? '';
    const list = (line, name) => line.match(new RegExp(`\\|\\s*${name}:([^|]*)`, 'i'))?.[1].match(/[A-Z]\d+/g) ?? [];
    const tasks = [...text.matchAll(/^\s*- \[([ x!])\] (T\d+)\b\s*(.*)$/gim)].map(([line, mark, id, rest]) => ({
        id: id.toUpperCase(),
        title: rest.split('|')[0].trim(),
        state: { ' ': 'open', 'x': 'done', '!': 'blocked' }[mark.toLowerCase()],
        needs: list(line, 'needs'),
        req: list(line, 'req'),
    }));
    const done = new Set(tasks.filter((t) => t.state === 'done').map((t) => t.id));
    const open = tasks.filter((t) => t.state === 'open');
    return {
        status: value('Status').toLowerCase(),
        session: value('Session'),
        tasks,
        open,
        blocked: tasks.filter((t) => t.state === 'blocked'),
        next: open.find((t) => t.needs.every((id) => done.has(id))) ?? null,
    };
}

export const readBoard = (project) => parseBoard(readFileSync(join(project, SHIP, 'BOARD.md'), 'utf8'));
