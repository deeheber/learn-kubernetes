# Score tracker

Scores and standings for a sports league, with an email when a team you follow finishes a game. It runs on any Kubernetes cluster from one Helm chart.

This folder is the working copy for the course in the repo root, and it's laid out to be lifted into its own repo as a team template.

## Layout

| Path | What's in it | Written in |
|---|---|---|
| `services/api` | HTTP service: JSON endpoints and one server-rendered page | Provided |
| `services/worker` | Scheduled fetcher: scores, standings, alerts | Provided |
| `k8s/` | Raw manifests | Module 2 |
| `chart/score-tracker/` | The Helm chart | Module 3 |
| `cluster-setup/` | Cluster-wide pieces applied once per cluster, such as the GatewayClass | Module 4 |
| `infra/` | Terraform: `bootstrap/`, `modules/cluster/`, `envs/staging/`, `envs/prod/` | Modules 4 and 6 |
| `scripts/`, `Makefile` | One command up, one command down, per environment | Module 4 |

Until you've written a piece, the tested version is in [`../solutions/`](../solutions/).

## Services

Both services are TypeScript on Node 24, run directly with no build step.

```bash
cd services/api && npm ci && npm test
```

```bash
cd services/worker && npm ci && npm test
```

Tests use hand-made fixtures in `services/worker/test/fixtures/`. They never call a live feed.

### Configuration

| Variable | Service | Meaning |
|---|---|---|
| `LEAGUE` | both | League name, for example `pwhl` |
| `FOLLOWED_TEAMS` | both | Comma-separated team codes to highlight and alert on |
| `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | both | Database connection |
| `DB_SECRET_ARN` | both | Instead of `PGPASSWORD`: an AWS Secrets Manager secret to read the password from |
| `JOB` | worker | `scores` or `standings` |
| `FEED_BASE_URL`, `FEED_KEY`, `FEED_CLIENT_CODE`, `FEED_LEAGUE_ID` | worker | The data feed. The worker calls only this host |
| `NOTIFY_MODE` | worker | `log` writes alerts to the log, `sns` publishes them |
| `SNS_TOPIC_ARN` | worker | The one topic the worker may publish to |

## Adding a league

1. Add a fetcher module in `services/worker/src/leagues/` that implements `LeagueFetcher` from `types.ts`, and register it in `leagues/index.ts`.
2. Add fixtures and a test for its parser.
3. Add a ConfigMap (or chart values) with that league's feed settings, and a pair of CronJobs that use it.

The database schema, the api, and the chart templates are league-agnostic.

## Using this as a template

Change these before it's yours:

- **The data source.** The default feed is undocumented and has no published terms. Use one you have the right to use.
- **Names:** the chart name, the `scores` namespace and release, and the `scores-<env>` resource names in `infra/modules/cluster`.
- **Region and sizes:** variables in `infra/`.
- **The page:** `services/api/src/page.ts`.
- **The database:** the chart only needs a host name and a Secrets Manager ARN, so a different Postgres (Aurora, for example) is a change to `infra/modules/cluster/database.tf` and nothing in Kubernetes.

## Operating it

| Task | Command |
|---|---|
| Install or upgrade | `make deploy ENV=staging` |
| Run a fetch now | `kubectl -n scores create job manual-scores --from=cronjob/scores-scores` |
| See what's deployed | `helm history scores -n scores` |
| Roll back | `helm rollback scores <revision> -n scores --wait` |
| Remove an environment | `make down ENV=staging` |

Roll back to a revision whose status is `deployed` or `superseded`. Rolling back to a `failed` revision applies the failure again.
