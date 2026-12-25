# bag

What people earn in Sweden, by job, place and years at work: [bag.proxysoul.com](https://bag.proxysoul.com)

People write their own pay, without names. Official numbers from SCB stand beside them.

It covers Sweden only for now. More countries can follow, and pull requests that help with that are welcome.

## Run it

You need [Bun](https://bun.sh).

```sh
bun install
bun dev
```

The first start makes a local database and fills it. You need no account and no keys.

| Command             | What it does                     |
| ------------------- | -------------------------------- |
| `bun run lint`      | Checks style and common mistakes |
| `bun run format`    | Fixes what it can                |
| `bun run typecheck` | Checks the types                 |
| `bun run build`     | Builds the site                  |
| `bun run migrate`   | Updates the local database       |
| `bun run seed`      | Loads the pay data again         |

## Where things are

| Folder         | What is in it                                                    |
| -------------- | ---------------------------------------------------------------- |
| `src/`         | The page                                                         |
| `src/strings/` | All text, in Swedish and English                                 |
| `worker/`      | The server: pages, share pictures, exchange rates, live visitors |
| `db/`          | The shape of the pay data and its migrations                     |
| `data/`        | The pay data, the job list and the scripts that load them        |

## Help out

1. Fork the repo and make a branch.
2. Make one change per pull request.
3. Run `bun run lint`, `bun run typecheck` and `bun run build`.
4. Open the pull request and say what changes for the reader. A picture helps when it can be seen.

Good first changes: a job that is missing or in the wrong place in `data/jobs.ts`, a word people search for in `src/data/words.json`, or a clearer sentence in `src/strings/`.

### Pay data

- Never add names, user names, links to posts, mail addresses or phone numbers.
- Job titles come from the list in `data/jobs.ts`, never as free text.
- Say where the numbers come from.

### A new country

The site is built around Sweden today. Open an issue before you start, so we can agree on the shape first. A country needs:

- an official source for pay per job, free to use
- its places, in the way Sweden has its regions in `db/schema.ts`
- its job names, matched to the ones in `data/jobs.ts`
- its tax rules, in the way `src/lib/tax.ts` has the Swedish ones
- its language in `src/strings/`

## Sources

- Pay people wrote: open posts on Reddit, and what visitors add on the site
- Official pay: [SCB](https://www.scb.se) and Medlingsinstitutet
- Exchange rates: the [European Central Bank](https://www.ecb.europa.eu), and [currency-api](https://github.com/fawazahmed0/exchange-api) for the currencies the bank does not have

## Your own copy

Copy `site.example.json` to `site.json`, fill in your Cloudflare account, database and address, then run `bun run migrate --remote` and `bun run deploy`.

License: [MIT](LICENSE)
