#!/usr/bin/env node
// Claude Code Stop hook: while the board says "running", Claude goes back to work instead of stopping.
// It stays out of the way in every other project and session, and while an agent is still working.
import { pathToFileURL } from 'node:url';
import { findProject, readBoard } from './board.mjs';

// Returns why Claude must continue, or null when it may stop.
export function reasonToContinue(board, input = {}) {
    if (board?.status !== 'running') return null;
    if (/^[\w-]{8,}$/.test(board.session) && input.session_id && board.session !== input.session_id) return null;
    if ((input.background_tasks ?? []).some((task) => task.type === 'subagent')) return null;

    const pause = 'If the user asked you to stop, or only they can help: set "Status: waiting" in docs/ship/BOARD.md (always allowed) and say what is needed to go on.';
    if (board.next) return `Rod Ship Kit: ${board.open.length} open task(s). Next is ${board.next.id} ${board.next.title}. Continue the loop in the rod-ship-kit skill. ${pause}`;
    if (board.open.length || board.blocked.length) {
        const left = [...board.blocked, ...board.open].map((t) => t.id).join(', ');
        return `Rod Ship Kit: nothing can be worked on (${left}: blocked, or waiting for a blocked task). ${pause}`;
    }
    if (!board.tasks.length) return `Rod Ship Kit: the board is running but has no tasks in the form "- [ ] T01 Title | needs: - | req: R01 | tries: 0". Fix the board. ${pause}`;
    return `Rod Ship Kit: every task is done. Do the finish phase of the rod-ship-kit skill, then run gate.mjs. Only the gate may set "Status: done". ${pause}`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    let text = '';
    for await (const chunk of process.stdin) text += chunk;
    const input = JSON.parse(text || '{}');
    const project = findProject(input.cwd ?? process.cwd());
    const reason = project && reasonToContinue(readBoard(project), input);
    if (reason) console.log(JSON.stringify({ decision: 'block', reason }));
}
