# House rules

An **example plug-in** for [Chef](https://github.com/suiramdev/chef). It refuses the commits and pull requests that break your team's rules:

- no commits on `main` or `master`, or the branches you choose
- commit messages start with a type, such as `fix: keep the cart after sign-in`
- pull requests have a description

All three are on once you install it. Change them in **More › House rules**.

It shows how to:

- change what Chef does, with `chef.operation` in the daemon part ([`src/daemon.ts`](src/daemon.ts)). The rules apply to the desktop and to a paired phone, because both ask the daemon
- refuse with a message that says what to do instead
- save settings with `chef.storage`, and change them from a page with `chef.method` and `chef.call` ([`src/app.tsx`](src/app.tsx))

## Try it

It needs Chef 0.4.0 or later. Install it from **Marketplace › Plug-ins**, or run it from this repository to change it:

```bash
npm ci
npm run build --workspace chef-house-rules
```

In Chef, open **Marketplace › Plug-ins › Add plug-in** and enter the full path to this folder. While it is on, Chef loads each new build by itself: run `npm run dev --workspace chef-house-rules` and edit `src`.

**What it can't stop:** an agent that runs `git commit` or `gh pr create` in its terminal doesn't go through Chef. Protect the branch on GitHub or GitLab for that.

## Make it yours

Create a plug-in with `npx @usechef/plugin-sdk new`, then copy `src` into it. [Chef's plug-in guide](https://github.com/suiramdev/chef/blob/dev/docs/plugins.md) explains every call used here.

## License

[MIT](LICENSE)
