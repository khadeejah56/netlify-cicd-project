# Netlify CI/CD Project

A minimal, professional static website with a fully automated CI/CD pipeline using **GitHub Actions** and **Netlify**. Every push to `main` runs a Jest test suite (10,000 programmatically generated test cases) and, on success, deploys the site to Netlify production automatically.

## Live Links

- **Public GitHub repository:** https://github.com/khadeejah56/netlify-cicd-project
- **Live Netlify website:** https://khadeejah56-netlify-cicd.netlify.app
- **Latest successful workflow run:** https://github.com/khadeejah56/netlify-cicd-project/actions/runs/49380442580

## Technology Stack

- **Frontend:** HTML5, CSS3 (no frameworks)
- **Testing:** Node.js (LTS), Jest 29, jsdom
- **CI/CD:** GitHub Actions
- **Hosting:** Netlify (production deploy via Netlify CLI)
- **Version control:** Git + GitHub

## Project Structure

```text
netlify-cicd-project/
├── index.html                  # Main static page
├── styles.css                  # External stylesheet
├── package.json                # Project metadata and scripts
├── package-lock.json           # Locked dependency versions
├── jest.config.js              # Jest configuration
├── netlify.toml                # Netlify build/publish configuration
├── .gitignore                  # Ignored files (node_modules, .env, .netlify)
├── README.md                   # Project documentation
├── tests/
│   └── index.test.js           # 10,000 programmatically generated Jest tests
├── jmeter/
│   └── netlify-load-test.jmx   # Configurable JMeter load-test plan
└── .github/
    └── workflows/
        ├── deploy.yml          # GitHub Actions CI/CD workflow
        └── jmeter-load-test.yml # Manually triggered JMeter load test
```

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended) and npm
- Git
- A GitHub account
- A Netlify account

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/khadeejah56/netlify-cicd-project.git
cd netlify-cicd-project
npm ci
```

> Use `npm ci` for a clean, reproducible install from `package-lock.json`. Use `npm install` if you are updating dependencies.

## Running the Tests

Execute the full Jest test suite:

```bash
npm test
```

The test suite contains **10,000 programmatically generated test cases** (created with `test.each` loops across 10 categories × 1,000 cases). The tests verify:

- HTML document title (case-insensitive match with the visible brand name)
- H1 heading text
- Description paragraph content
- Version label presence and value
- CSS stylesheet reference
- HTML document structure (html/head/body)
- Required meta attributes (charset, viewport, description, lang)
- Element existence and uniqueness
- Correct HTML semantics (header/nav/main/section/footer/hierarchy)
- CSS file content and key selectors

The command exits with a non-zero status if any test fails.

## JMeter Load Test

The JMeter plan in `jmeter/netlify-load-test.jmx` tests the deployed homepage and verifies a successful HTTP response. Run it from the repository root with JMeter installed:

```bash
jmeter -n -t jmeter/netlify-load-test.jmx \
  -Jthreads=10 -Jramp_up=30 -Jscheduler=true -Jduration=60 \
  -l jmeter/results.jtl -e -o jmeter/report
```

You can override the target with `-Jtarget_host`, `-Jtarget_protocol`, and `-Jtarget_path`. GitHub Actions also provides a **JMeter Load Test** workflow under **Actions → Run workflow**, with inputs for the target URL, users, ramp-up time, and duration. This is load testing; Netlify provides the production CDN/load distribution, while this repository does not run its own infrastructure load balancer.

## Netlify Configuration

This project includes a `netlify.toml` that tells Netlify what to publish:

```toml
[build]
  publish = "."
```

### Option A: Import the GitHub repo in Netlify (recommended for this project)

1. Log in to [Netlify](https://app.netlify.com/).
2. Click **Add new site** → **Import an existing project**.
3. Choose **GitHub** and authorize Netlify to access your repositories.
4. Select the `khadeejah56/netlify-cicd-project` repository.
5. For build settings:
   - **Build command:** leave empty (or `npm test` if you want Netlify-side builds; this project deploys via GitHub Actions)
   - **Publish directory:** `.`
6. Click **Deploy site** (the first deploy may be manual; subsequent production deploys are handled by GitHub Actions).
7. Note your **Site ID** and create a **Personal Access Token** for GitHub Actions (see below).

### Option B: Netlify CLI (manual)

```bash
npm install -g netlify-cli
netlify login
netlify init   # or: netlify sites:create
netlify deploy --prod --dir=.
```

## GitHub Secrets Configuration

The GitHub Actions workflow deploys to Netlify using two secrets. Add them here:

**GitHub Repository → Settings → Secrets and variables → Actions → New repository secret**

| Secret name | Where to get it | Notes |
|---|---|---|
| `NETLIFY_AUTH_TOKEN` | Netlify → **User settings** → **Applications** → **Personal access tokens** → *New access token* | Treat this like a password. Never commit it. |
| `NETLIFY_SITE_ID` | Netlify → your site → **Site configuration** → **Site details** → *Site ID* (also called “API ID”) | Identifies which Netlify site to deploy to. |

Steps in detail:

1. Go to https://github.com/khadeejah56/netlify-cicd-project/settings/secrets/actions
2. Click **New repository secret**.
3. Name: `NETLIFY_AUTH_TOKEN` — paste the token you generated in Netlify. Save.
4. Click **New repository secret** again.
5. Name: `NETLIFY_SITE_ID` — paste your site's Site ID from Netlify. Save.

## CI/CD Workflow (GitHub Actions)

Workflow file: `.github/workflows/deploy.yml`

### Triggers
- **push** to `main`
- **pull_request** targeting `main`

### Jobs

#### 1. `test`
- Runs on `ubuntu-latest`.
- Checks out the code (`actions/checkout@v4`).
- Sets up Node.js LTS with npm caching (`actions/setup-node@v4`).
- Installs dependencies with `npm ci`.
- Runs `npm test`. **The workflow fails if any test fails.**

#### 2. `deploy`
- Runs **only after** the `test` job succeeds (`needs: test`).
- Runs **only on pushes to `main`** (not on pull requests).
- Checks out the code and sets up Node.js.
- Deploys to Netlify production using:
  ```bash
  npx netlify-cli deploy --prod --dir=. --site="$NETLIFY_SITE_ID" --auth="$NETLIFY_AUTH_TOKEN"
  ```
- Credentials are passed via GitHub Secrets (`NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`) and are never printed or committed.

## How Automatic Deployment Works

1. You make a change locally (e.g., update the heading or version label).
2. Commit and push to `main`:
   ```bash
   git add .
   git commit -m "Update heading and version"
   git push origin main
   ```
3. GitHub Actions automatically starts the workflow.
4. The **Test** job runs the 10,000 Jest tests.
5. If tests pass, the **Deploy** job publishes the site to Netlify.
6. The live Netlify URL reflects the new version within moments.

## Making a Visible Update (example)

```bash
# edit index.html (e.g., change heading and version to 1.1)
npm test                # confirm tests still pass locally
git add index.html tests/index.test.js README.md
git commit -m "Bump to Version 1.1 and update heading"
git push origin main    # triggers CI/CD automatically
```

Title-only edits (for example `Hello` → `hello`) need no test change: the title test compares the `<title>` with the visible `.brand-name` case-insensitively. For any other content change, edit `index.html`, run `npm test` until it is green, then commit and push; the passing Test job automatically triggers the Netlify deploy.

## Security Notes

- Never commit `.env`, `node_modules/`, or `.netlify/` (covered by `.gitignore`).
- Never hardcode tokens or secrets in source files or workflow logs.
- Store deployment credentials only in GitHub Actions Secrets.

## License

This project is provided for educational/demonstration purposes.
