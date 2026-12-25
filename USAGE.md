# How to use this course

## What you need

A Mac with [Homebrew](https://brew.sh) and Docker Desktop. Everything else the course uses is in the [`Brewfile`](Brewfile), and Module 0, Lesson 1 installs it with you and explains each tool. Modules 0 to 3 are free and run on your laptop. Modules 4 to 6 need an AWS account and cost money, which the [README](README.md#what-the-paid-modules-cost) covers.

## Start here

1. Clone the repo and serve the pages from its top folder. A local server keeps your progress checkmarks more reliably than opening the files directly.

   ```bash
   python3 -m http.server 8377
   ```

2. Open `http://localhost:8377/index.html`. That's the dashboard, with every lesson linked in order.
3. Start with Module 0, Lesson 1.

Each lesson is one sitting of 30 to 45 minutes. It opens with a short recap, so gaps between sittings are fine.

## Where things live

- **`project/`** is where you do the work. The app code in `project/services/` is provided. You write the manifests, the chart, the Terraform, and the pipeline.
- **`solutions/`** holds tested reference answers for each module, for when you're stuck.
- **Progress** is a set of checkboxes saved in your browser. No account, nothing sent anywhere.

## With a tutor (optional)

The repo includes the [teach-me](.claude/skills/teach-me/) skill, so Claude Code can act as a tutor that knows the course.

1. Open the repo folder in Claude Code.
2. Send a short message such as `let's continue` or `start Module 0`. The skill sees `curriculum.json` and picks up from the lesson marked as current.
3. Work through the lesson page. Ask when you're stuck, or ask it to check what you wrote in `project/`.
4. When you finish, tell it. It records the lesson as done in `curriculum.json`.

- The tutor reads progress from `curriculum.json`, not from the browser checkboxes, so tell it if you finished a lesson on your own.
- If you forked this repo, `curriculum.json` holds my progress. Set `progress.completed` to `[]` and `progress.current` to `m0-l1` before your first session.

## Uninstall

Everything the course installs, and how to remove it. The first lesson has the same list with a line on what each tool is for: [Your uninstall list](module-00-orientation/lesson-01-tools.html#uninstall).

```bash
kind delete cluster --name scores
```

```bash
helm repo remove metrics-server
```

```bash
brew uninstall kind cloud-provider-kind helm k9s hashicorp/tap/terraform
```

```bash
brew untap hashicorp/tap
```

`kubectl`, the AWS CLI, and Docker Desktop are in the `Brewfile` too. Remove them the same way if you installed them only for this course. To remove the images the course built, run `docker image rm score-api:0.1.0 score-worker:0.1.0`.

In AWS, `make down ENV=staging`, `make down ENV=prod`, and `make destroy-bootstrap` remove everything the course creates. The last lesson of Module 4 has a checklist for confirming nothing is left.

For what the course covers, what it costs, and what was tested, see the [README](README.md).
