# Mission board

An **example plug-in** for [Chef](https://github.com/suiramdev/chef). It adds a page with your missions in columns: the ones that need you, the ones at work, the ones to review, and the ones you have read. Open, start or archive missions from it.

It shows how to:

- add a page to the sidebar, with `chef.page` ([`src/app.tsx`](src/app.tsx))
- read missions, projects and agents live, on every connected server, with `chef.useMissions` and the other hooks ([`src/Board.tsx`](src/Board.tsx))
- act on missions with `chef.startMission` and `chef.archiveMission`, and show why Chef refused
- fit Chef's look, with its components, its theme variables and `chef.styles`

It overrides nothing and only uses calls that stay the same within a major version of the SDK.

## Try it

It needs Chef 0.4.0 or later. Install it from **Marketplace › Plug-ins**, or run it from this repository to change it:

```bash
npm ci
npm run build --workspace chef-mission-board
```

In Chef, open **Marketplace › Plug-ins › Add plug-in** and enter the full path to this folder. While it is on, Chef loads each new build by itself: run `npm run dev --workspace chef-mission-board` and edit `src`.

## Make it yours

Create a plug-in with `npx @usechef/plugin-sdk new`, then copy `src` into it. [Chef's plug-in guide](https://github.com/suiramdev/chef/blob/dev/docs/plugins.md) explains every call used here.

## License

[MIT](LICENSE)
