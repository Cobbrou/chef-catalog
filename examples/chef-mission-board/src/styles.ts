export const styles = `
.board { display: flex; min-height: 100%; flex-direction: column; gap: 12px; padding: 20px 24px; font-size: 14px; }

header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
h1 { margin-right: auto; font-size: 18px; font-weight: 600; }
.project { width: 180px; }
form { display: flex; flex: 0 1 420px; flex-wrap: wrap; gap: 8px; }
.prompt { flex: 1; min-width: 180px; }
.problem { flex-basis: 100%; color: var(--destructive); }

.message { display: flex; min-height: 28px; align-items: center; gap: 4px; color: var(--muted-foreground); }
.message.failed { color: var(--destructive); }

.columns { display: grid; flex: 1; grid-template-columns: repeat(4, minmax(220px, 1fr)); gap: 16px; overflow-x: auto; }
section { display: flex; min-width: 0; flex-direction: column; gap: 8px; }
h2 { display: flex; align-items: center; gap: 8px; font-weight: 500; }
.count { color: var(--muted-foreground); font-weight: 400; }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--muted-foreground); }
.dot.is-waiting { background: #f59e0b; }
.dot.is-working { background: #3b82f6; }
.dot.is-review { background: #22c55e; }
.empty { padding: 16px 12px; border: 1px dashed var(--border); border-radius: 12px; color: var(--muted-foreground); font-size: 13px; }

section ul { display: grid; gap: 8px; }
.card { position: relative; display: grid; gap: 8px; padding: 12px; border: 1px solid var(--border); border-radius: 12px; background: var(--card); }
.card:hover { background: var(--hover); }
.card a { overflow-wrap: anywhere; font-weight: 500; outline: none; }
.card a::after { content: ""; position: absolute; inset: 0; border-radius: 12px; }
.card a:focus-visible::after { outline: 2px solid var(--ring); }
.card p { display: flex; min-width: 0; align-items: center; gap: 6px; color: var(--muted-foreground); font-size: 12px; }
.avatar { width: 18px; height: 18px; flex: none; }
.about { overflow: hidden; flex: 1; text-overflow: ellipsis; white-space: nowrap; }
.card time { flex: none; }
.archive { position: absolute; right: 6px; bottom: 6px; background: var(--card); opacity: 0; }
.card:hover .archive, .archive:focus-visible { opacity: 1; }
`;
