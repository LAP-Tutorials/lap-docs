import { openAsBlob } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";

const token = process.env.GOOGLE_ACCESS_TOKEN;
const run = process.env.GITHUB_RUN_ID;
const attempt = process.env.GITHUB_RUN_ATTEMPT;
const archivePath = process.argv[2];

if (!token || !/^[0-9]+$/.test(run ?? "") || !/^[0-9]+$/.test(attempt ?? "") || !archivePath) {
  throw new Error("A GitHub Actions run, Google access token, and source archive are required.");
}

const releaseId = `gh-${run}-${attempt}`;
const project = "lap-docs-c9078";
const region = "europe-west4";
const backend = `projects/${project}/locations/${region}/backends/lap-docs`;
const api = "https://firebaseapphosting.googleapis.com/v1/";
const bucket = "lap-docs-apphosting-source-897960732857";
const object = `lap-docs-${releaseId}.zip`;

async function request(url, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(url, { ...options, headers, signal: AbortSignal.timeout(120_000) });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(`Google Cloud returned HTTP ${response.status}. ${data.error?.message ?? response.statusText}`);
  }
  return data;
}

async function submit(collection, query, body) {
  return request(`${api}${backend}/${collection}?${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function waitForOperation(operation, label) {
  const deadline = Date.now() + 20 * 60_000;
  while (!operation.done) {
    if (Date.now() >= deadline) throw new Error(`${label} timed out. Check the App Hosting console.`);
    await delay(5_000);
    operation = await request(api + operation.name);
  }
  if (operation.error) throw new Error(`${label} failed. ${operation.error.message}`);
  return operation.response;
}

const zip = await openAsBlob(archivePath, { type: "application/zip" });
const uploadUrl = `https://storage.googleapis.com/upload/storage/v1/b/${bucket}/o`;
const query = new URLSearchParams({ uploadType: "media", name: object, ifGenerationMatch: "0" });
await request(`${uploadUrl}?${query}`, {
  method: "POST",
  headers: { "Content-Type": zip.type },
  body: zip,
});

const buildPath = `${backend}/builds/${releaseId}`;
const buildOperation = await submit("builds", `buildId=${releaseId}`, {
  source: { archive: { userStorageUri: `gs://${bucket}/${object}`, rootDirectory: "." } },
});
console.log(`Building ${releaseId}.`);
const build = await waitForOperation(buildOperation, "Build");
if (build?.state !== "READY") {
  throw new Error(`Build ended in state ${build?.state}. ${build?.buildLogsUri ?? ""}`);
}

const rolloutOperation = await submit("rollouts", `rolloutId=${releaseId}`, { build: buildPath });
console.log(`Rolling out ${releaseId}.`);
let rollout = await waitForOperation(rolloutOperation, "Create rollout");
const activeStates = new Set(["QUEUED", "PENDING_BUILD", "PROGRESSING"]);
const rolloutDeadline = Date.now() + 5 * 60_000;
while (activeStates.has(rollout?.state)) {
  if (Date.now() >= rolloutDeadline) throw new Error("Rollout timed out. Check the App Hosting console.");
  await delay(5_000);
  rollout = await request(`${api}${backend}/rollouts/${releaseId}`);
}
if (rollout?.state !== "SUCCEEDED") {
  throw new Error(`Rollout ended in state ${rollout?.state}. ${rollout?.error?.message ?? "Check the App Hosting console."}`);
}
console.log("LAP Docs deployed successfully.");
