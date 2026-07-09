# DevOps-Quiz-Frontend

Frontend monorepo of the [DevOps-Quiz](https://github.com/Slavk11/DevOps-Quiz)
platform — three applications, each with its own build and Docker image,
shipped through one shared CI pipeline.

| App | Stack | Serves | Purpose |
|---|---|---|---|
| **`app`** | ReactJS | app.devops-quiz.com | Quiz management & leads — the user's personal account |
| **`land`** | Hugo (static) | devops-quiz.com | Promo site |
| **`widget`** | React + Redux, webpack | embedded on third-party sites | The quiz itself, rendered on any website |

## Structure

```
.
├── app/                  # React SPA — user account
│   ├── src/  public/
│   ├── Dockerfile        # own image
│   └── Makefile          # local build & run
├── land/                 # Hugo static promo site
│   ├── site/
│   ├── Dockerfile
│   └── Makefile
├── widget/               # embeddable quiz renderer
│   ├── src/              # React + Redux (actions / reducers / store / components)
│   ├── quizloader.js     # tiny loader script — the embed entry point
│   ├── demo_data/        # sample quizzes for local development
│   ├── webpack.config.js
│   └── Makefile
└── .gitlab-ci.yml        # includes the shared CI library (frontend templates)
```

## How the widget embeds

The widget is the product's core trick: a quiz built in `app` renders on any
external website.

```
third-party site
  └── <script src=".../quizloader.js">     ← tiny loader
        └── loads the widget bundle from S3/CDN
              └── fetches quiz data from the platform API
                    └── renders the quiz in place
```

- **`quizloader.js`** is intentionally tiny — the host page pays almost
  nothing for the embed; the heavy bundle loads asynchronously
- The bundle is **built by webpack and shipped to S3** — the widget is served
  as static files, no widget backend required
- Styles are scoped so the widget doesn't fight the host page's CSS
- `demo_data/` allows developing the widget locally without a running backend

## Build & delivery

Each app builds independently and ships as its own artifact:

- **`app`** → Docker image (React build served by the container)
- **`land`** → Docker image (Hugo-generated static site)
- **`widget`** → static webpack bundle, uploaded to S3 and served via CDN
  through the `show` service

The pipeline comes from the shared
[CI library](https://github.com/Slavk11/DevOps-Quiz-CI-Lib) (`frontend/`
templates): build → package → deploy, with a
**dynamic review environment per branch** — every frontend change gets its
own URL before merge.

`Makefile` in each app gives one-command local development (`make build`,
`make run`) — the same targets CI uses, so "works locally" and "works in CI"
are the same thing.

## Design decisions

- **Monorepo for the frontend, not one repo per app** — the three apps share
  a release rhythm and a product surface; one MR can change the widget and
  the account UI together
- **Widget as static files** — serving the quiz from S3/CDN scales with
  traffic for free and keeps third-party embeds independent from platform
  deploys
- **Loader + bundle split** — host pages embed one small script that never
  changes; the widget itself can be rebuilt and reshipped without asking
  anyone to update their embed code
- **Makefile as the contract** — local dev and CI run identical commands

---

Part of the **[DevOps-Quiz](https://github.com/Slavk11/DevOps-Quiz)** platform ·
[Terraform](https://github.com/Slavk11/DevOps-Quiz-Terraform) ·
[Infra](https://github.com/Slavk11/DevOps-Quiz-Infra) ·
[Charts](https://github.com/Slavk11/DevOps-Quiz-Charts) ·
[CI library](https://github.com/Slavk11/DevOps-Quiz-CI-Lib) ·
[GitLab Runner](https://github.com/Slavk11/DevOps-Quiz-Gitlab-Runner)
