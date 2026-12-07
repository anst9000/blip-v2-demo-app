# Blip v2-demo

A small example app built with Vue 3, TypeScript, Vite and FKUI (Försäkringskassan's design
system). All data is made up demo data, served in the browser.

Based on [fk-demo-app](https://github.com/anst9000/fk-demo-app), with these views:

- **Start**
- **Applikationer**: list with search, column settings (some columns hidden by default), a
  link to each application in another internal system, a tab grouped by delsystem, and a detail
  page with the application's packages, versions and deliveries
- **Paket**: two tabs, RPM-paket and Sidopaket, each a list of file names with search, sorting
  and column settings. Each package opens a page (`/paket/:typ/:filnamn`, typ `rpm` or
  `sidopaket`) with every application version it has been in: one tab with all of them, with
  search, sorting and column settings, and one grouped per application

See [BEGREPP.md](BEGREPP.md) for what delsystem, applikation, paket, version and leverans mean.

The whole app is wrapped in `FErrorHandlingApp` (with `ErrorPlugin`), `FOffline` shows a message
when the network drops, and the page header has a light/dark/auto theme switch. See
[FKUI-THEME.md](FKUI-THEME.md) for how the themes work.

## Backend

The app needs no backend. By default the repositories (`src/repositories/`) get their data from
`src/mock/demoBackend.ts`, in the browser: it loads `src/mock/data/applikationer.json` and
`src/mock/data/paket.json` lazily and builds packages, versions and deliveries from the
applications (`src/mock/generate.ts`). A package's applications are made up from its name
(`src/mock/paketForekomster.ts`), so the same package always gets the same rows. Every answer is
delayed 300 ms. So the app works with
`npm run dev`, `npm run preview` or any static file server for `dist/`.

To use a real backend, copy `.env.example` to `.env.local` and set `VITE_API_URL`. The app then
fetches everything over HTTP from there (`src/api/http.ts`):

| Endpoint | Returns |
|---|---|
| `GET /applikationer` | The delsystem with their applications |
| `GET /applikationer/:id/versioner` | An application's versions and packages, newest first |
| `GET /leveranser?applikation=:id` | The deliveries that include an application, newest first |
| `GET /paket` | `{ rpmFilnamnLista, sidopaketFilnamnLista }`: the file names of the rpm and side packages |
| `GET /paket/:typ/:filnamn/applikationer` | The application versions a package has been in (`typ` is `rpm` or `sidopaket`, `filnamn` URL-encoded); 404 for an unknown package. Fields: see `PaketForekomst` in `src/types/paket.ts` |

## Link to the internal system

The "Internt system" column in the Applikationer list opens the application's page in another
internal system, in a new window. The address comes from `VITE_INTERNT_SYSTEM_URL`, where `{id}`
is replaced by the application's id (see `src/utils/internSystem.ts`). Until it is set, the link
goes to a mock page in this app, `/mock/internt-system/applikation/:id`, which only shows the
application's name and id.

## Commands

```sh
npm install
npm run dev      # development server
npm run build    # type check and production build
npm run preview  # serve the production build
```
