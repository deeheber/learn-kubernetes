# Learn Kubernetes, from a laptop to EKS

A self-guided course built around one real app: a PWHL score tracker that pulls live results, stores them, shows them on a page, and emails the final score when a team you follow plays.

This repo is two things:

1. **A working multi-service app on Kubernetes**, deployed the same way to a local cluster and to Amazon EKS, with Helm and Terraform. It's meant to be reusable as a starting template for a team.
2. **The course that builds it**, 34 lessons of 30 to 45 minutes each, written for people who already run containers on AWS (ECS in particular) and want durable Kubernetes fundamentals.

## The app

<img src="assets/score-tracker.png" width="700" alt="The score tracker page: a table of recent PWHL finals above a table of upcoming games, with the Seattle Torrent highlighted in teal.">

| Part | Runs as | Does |
|---|---|---|
| `api` | Deployment, Service, Gateway route | Recent finals, upcoming games, and standings, as JSON and one server-rendered page |
| `worker` | Two CronJobs from one image | Fetches scores and standings from the league's feed, writes them idempotently, sends one alert per final for followed teams |
| Postgres | StatefulSet locally, RDS on EKS | Storage. The chart switches between the two with one value |
| Alerts | SNS topic, reached through EKS Pod Identity | One plain-text email per final. On a local cluster the worker logs the message instead |

```text
                    ┌──────────── cluster ─────────────┐
 league feed ◀──────│ worker (CronJobs) ──▶ Postgres   │
                    │        │                  ▲      │
 email ◀── SNS ◀────│────────┘                  │      │
                    │                          api     │
 browser ───────────│──▶ Gateway ──▶ Service ───┘      │
                    └──────────────────────────────────┘
```

It's built so another league is one fetcher module in the worker plus one ConfigMap. The database, the api, and the chart don't change.

### About the data source

The worker reads the feed the league's own site uses. It's undocumented and has no published terms, so the worker polls a few times a day and the access key stays in a Kubernetes Secret, out of this repo. **If you reuse this as a template, swap in a data source you have the right to use.** Unit tests and CI run on small hand-made fixtures and never call the feed.

## The course

[`index.html`](index.html) is the dashboard. [USAGE.md](USAGE.md) covers setup, where your work goes, the built-in Claude Code tutor, and uninstalling.

| # | Module | Cost |
|---|---|---|
| 0 | Orientation: tools, an ECS-to-Kubernetes map, a local cluster that answers a request | Free |
| 1 | Building blocks: reconciliation, Pods, Deployments, Services, config, probes, resources | Free |
| 2 | The project on raw manifests: images, storage, Gateway routing, CronJobs, rollouts | Free |
| 3 | Helm: a chart, values per environment, upgrades and rollbacks, a short look at Kustomize | Free |
| 4 | EKS with Terraform: state, a cluster, ECR, RDS, Pod Identity, a load balancer | Costs money in AWS |
| 5 | Team-ready: RBAC, GitHub Actions with OIDC, Argo CD, metrics and logs, upgrades | Costs money in AWS |
| 6 | Capstone: a prod cluster, promoting the same image digest, rolling back | Costs money in AWS |

Modules 0 to 3 stand alone as a complete, free course. Every module ends with a break-and-fix lab and interview-style questions.

### What the paid modules cost

One environment is about **$0.30 an hour, or $7 a day**, at us-west-2 list prices on 2026-12-24 with one small node. In the test run a full build took 15 minutes and a teardown under 5, so tearing down after every sitting keeps Modules 4 to 6 under about $10 in total. Leaving it up throughout is about $320.

Every paid lesson opens with what it creates and what it costs, and ends with a teardown step. Module 4 also sets up an AWS Budgets alert.

### What was tested

Everything in Modules 0 to 4 and 6 was run on real clusters, locally and in AWS, before it was written up. These parts were written from official docs and checked for syntax, but not yet run end to end. Their lessons say so where it applies:

- The `deploy-staging` GitHub Actions workflow. CI runs on every pull request.
- Argo CD against GitHub or EKS. It was run on the local cluster.
- The pipeline version of promotion, with a manual approval.
- An EKS version upgrade.

## Who did what

I'm working through this course in public. The curriculum, the lesson pages, the app's starter code, and the reference solutions were built with [Claude Code](https://claude.com/product/claude-code), directed and reviewed by me, and tested against real clusters before anything was written up. The work in `project/` beyond the starter services is mine, committed lesson by lesson. [`credits.html`](credits.html) lists every source.

## Credits

The course format comes from the **teach-me** skill by [@bjamba](https://github.com/bjamba/bjamba-skills), copied into `.claude/skills/teach-me/` with the author's permission.
