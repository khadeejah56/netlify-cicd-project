# Netlify CI/CD Project

A minimal static website with an automated CI/CD pipeline using **GitHub Actions** and **Netlify**. On every push to `main` (or manual run), the pipeline runs tests, deploys to Netlify, then runs an Apache JMeter load test against the live site and uploads performance reports.

## Live Website

- **Netlify (live):** https://khadeejah56-netlify-cicd.netlify.app/
- **GitHub repo:** https://github.com/khadeejah56/netlify-cicd-project

## Technologies Used

- HTML5, CSS3 (static site)
- Node.js + Jest (tests)
- GitHub Actions (CI/CD)
- Netlify CLI / Netlify hosting (deployment)
- Apache JMeter (load testing)

## Project Structure

```text
project/
├── .github/
│   └── workflows/
│       └── deploy.yml            # CI/CD + Netlify deploy + JMeter
├── jmeter/
│   └── netlify-load-test.jmx     # JMeter test plan (Thread Group + HTTP Request)
├── tests/
│   └── index.test.js             # Jest tests
├── index.html
├── styles.css
├── netlify.toml
├── .env.example                  # Variable names only (no real secrets)
├── .gitignore
├── jest.config.js
├── package.json
├── package-lock.json
└── README.md
```

## Local Setup

```bash
git clone https://github.com/khadeejah56/netlify-cicd-project.git
cd netlify-cicd-project
npm ci
npm test
```

Open `index.html` in a browser (or run `npx serve .`) to view the site locally.

## Netlify Deployment Configuration

This project deploys to Netlify using the Netlify CLI inside GitHub Actions.

- `netlify.toml` publishes the static site from the project root (`publish = "."`).
- The workflow deploys to production with:
  ```bash
  npx --yes netlify-cli deploy --prod --dir=. --site="$NETLIFY_SITE_ID" --auth="$NETLIFY_AUTH_TOKEN"
  ```
- The live site configured for this project: `https://khadeejah56-netlify-cicd.netlify.app/`

### Netlify values you need
1. **NETLIFY_AUTH_TOKEN** (Personal access token)  
   Netlify -> **User settings** -> **Applications** -> **Personal access tokens** -> New access token
2. **NETLIFY_SITE_ID** (Site/API ID)  
   Netlify -> your site -> **Site configuration** -> **Site details** -> **Site ID**

## GitHub Secrets Configuration (Required)

Add secrets here:
**GitHub Repository -> Settings -> Secrets and variables -> Actions -> New repository secret**

| Secret name | Required | Value |
|---|---:|---|
| `NETLIFY_AUTH_TOKEN` | Yes | Your Netlify personal access token |
| `NETLIFY_SITE_ID` | Yes | Your Netlify site ID (API ID) |

Optional (only if your setup requires them): `NETLIFY_ACCOUNT_ID`, `NETLIFY_PROJECT_ID` (names are listed in `.env.example`).

### Security rules
- Never hardcode tokens/passwords in code or YAML.
- Never commit real credentials. `.env` is ignored by git (`.env.example` contains names only).
- The workflow reads secrets via `${{ secrets.NETLIFY_AUTH_TOKEN }}` and `${{ secrets.NETLIFY_SITE_ID }}` and does not print them.

## CI/CD Workflow (GitHub Actions)

Workflow file: `.github/workflows/deploy.yml`

### Triggers
- **Automatic:** push to `main`
- **Manual:** `workflow_dispatch` (Actions tab -> Run workflow) with configurable JMeter inputs

### Stages / Jobs (with dependencies)
1. **Test and Validate** (`test`)
   - Checkout repository
   - Set up Node.js
   - Install dependencies (`npm ci`)
   - Run project tests (`npm test`)
   - Validate required HTML/project files
2. **Deploy to Netlify** (`deploy`, needs `test`)
   - Runs only after tests pass
   - Deploys production site to Netlify using GitHub Secrets
3. **JMeter Load Test** (`jmeter-load-test`, needs `deploy`)
   - Runs only after successful deployment
   - Installs Java + Apache JMeter
   - Runs `jmeter/netlify-load-test.jmx` against the live Netlify URL
   - Generates JTL results + HTML performance report
   - Checks results and fails the job on failed samples
   - Uploads report/results as GitHub Actions artifacts

## Apache JMeter Load Testing

Test plan: `jmeter/netlify-load-test.jmx` (contains a Thread Group and HTTP Request sampler).

### What the test does
- Sends HTTP GET requests to the deployed Netlify homepage
- Configurable parameters:
  - Concurrent users (threads): **1000**
  - Ramp-up time: **30 seconds**
  - Test duration: **60 seconds** (default)
- Assertions (performance/functional checks):
  - HTTP response code is `200`
  - Response contains `Hello Netlify CI/CD Pipeline`
  - Response time is under `3000 ms`

### Reports generated
- `jmeter/results.jtl` (raw results)
- `jmeter/report/` (HTML performance report dashboard)

### How to run the workflow manually
1. GitHub repo -> **Actions**
2. Select **CI/CD Pipeline**
3. Click **Run workflow**
4. Enter (or keep defaults): target URL, users=1000, ramp-up=30, duration=60
5. Click **Run workflow**

### How to view JMeter HTML reports
1. Open the workflow run in GitHub Actions
2. Open the **JMeter Load Test** job (logs show pass/fail summary)
3. Download artifacts from the run page:
   - `jmeter-html-report` (extract and open `index.html`)
   - `jmeter-results-jtl` (raw JTL)

### Run JMeter locally (optional)
Requires Java and Apache JMeter installed.
```bash
rm -rf jmeter/report jmeter/results.jtl
mkdir -p jmeter/report
jmeter -n -t jmeter/netlify-load-test.jmx \
  -Jtarget_protocol=https \
  -Jtarget_host=khadeejah56-netlify-cicd.netlify.app \
  -Jtarget_path=/ \
  -Jthreads=1000 -Jramp_up=30 -Jduration=60 \
  -l jmeter/results.jtl -e -o jmeter/report
```
Open `jmeter/report/index.html` for the HTML report.

## How to Demonstrate Automatic HTML Update (Evaluation)

1. Edit `index.html` (change the `<h1>` text).
2. Commit and push to `main`:
   ```bash
   git add index.html
   git commit -m "Update homepage text for demo"
   git push origin main
   ```
3. In GitHub Actions, show the **CI/CD Pipeline** run: Test -> Deploy -> JMeter all green.
4. Refresh https://khadeejah56-netlify-cicd.netlify.app/ and show the updated text.

> If you change text that Jest expects (like the exact `<h1>`/version), update the matching expectation in `tests/index.test.js` and run `npm test` before pushing.

## Troubleshooting

- **Deploy fails (missing secrets):** add `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID` in GitHub Actions secrets.
- **JMeter fails:** check the live URL is reachable and returns the expected heading; download the JMeter artifact for details.
- **Tests fail after content edit:** update `tests/index.test.js` to match the intended content.
