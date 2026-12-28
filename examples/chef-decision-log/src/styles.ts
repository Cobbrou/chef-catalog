export const styles = `
.log { display: grid; width: 100%; max-width: 800px; align-content: start; gap: 16px; margin: 0 auto; padding: 32px 24px; font-size: 14px; }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.search { width: 220px; }
h1 { font-size: 20px; font-weight: 600; }
.intro { color: var(--muted-foreground); }

form { display: grid; grid-template-columns: 1fr 180px auto; gap: 8px; padding: 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--card); }
.decision, form > [role="alert"] { grid-column: 1 / -1; }
.scope { width: 100%; }
[role="alert"] { color: var(--destructive); }

.empty { padding: 32px; border: 1px dashed var(--border); border-radius: 12px; color: var(--muted-foreground); text-align: center; }
.log ul { display: grid; }
.log li { display: flex; align-items: start; justify-content: space-between; gap: 16px; padding: 14px 0; border-top: 1px solid var(--border); }
.log li:first-child { border-top: 0; }
.log li div { display: grid; min-width: 0; gap: 4px; overflow-wrap: anywhere; }
.log strong { font-weight: 500; }
.log li p, .log small { color: var(--muted-foreground); }
.log small { font-size: 12px; }
.log small a { text-decoration: underline; text-underline-offset: 2px; }
.log small a:hover { color: var(--foreground); }

.recorded { display: inline-flex; max-width: 100%; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid var(--border); border-radius: 10px; font-size: 14px; }
.recorded:hover { background: var(--hover); }
.log-icon { width: 16px; height: 16px; flex: none; color: var(--muted-foreground); }
`;
