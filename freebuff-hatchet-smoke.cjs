'use strict';

// BookDiwa Hatchet background job + smoke test.
// Requires HATCHET_CLIENT_TOKEN in the environment (Worker token with run read/trigger).

const assert = require('node:assert/strict');
const { HatchetClient } = require('@hatchet-dev/typescript-sdk/v1');

const TASK_NAME = 'bookdiwa-hatchet-smoke';
const WORKER_NAME = 'bookdiwa-hatchet-worker';

const SYNTHETIC_INPUT = {
  bookTitle: 'BookDiwa Smoke Test',
  copies: 3,
};

const EXPECTED_OUTPUT = {
  service: 'bookdiwa',
  bookTitle: 'BookDiwa Smoke Test',
  copies: 3,
  label: 'bookdiwa-smoke-completed',
};

async function main() {
  if (!process.env.HATCHET_CLIENT_TOKEN) {
    throw new Error(
      'HATCHET_CLIENT_TOKEN is not set. Add a Hatchet Cloud worker token to the environment.'
    );
  }

  const hatchet = HatchetClient.init();

  const smokeTask = hatchet.task({
    name: TASK_NAME,
    retries: 1,
    fn: async (input) => {
      return {
        service: 'bookdiwa',
        bookTitle: input.bookTitle,
        copies: input.copies,
        label: 'bookdiwa-smoke-completed',
      };
    },
  });

  const worker = await hatchet.worker(WORKER_NAME, {
    workflows: [smokeTask],
    slots: 1,
  });

  let runner;
  try {
    runner = worker.start();
    await worker.waitUntilReady(15_000);

    const ref = await smokeTask.runNoWait(SYNTHETIC_INPUT);
    const runId = await ref.getWorkflowRunId();
    console.log(`Hatchet run ID: ${runId}`);

    const detail = await waitForTerminal(hatchet, ref, 60_000);
    console.log(`Hatchet run status: ${detail.status}`);

    assert.equal(detail.status, 'COMPLETED', `Expected COMPLETED, got ${detail.status}`);

    const taskRuns = Object.values(detail.taskRuns || {});
    assert.ok(taskRuns.length > 0, 'Expected at least one task run in the run details');

    const taskRun = taskRuns.find((run) => run.readableId === TASK_NAME) || taskRuns[0];
    assert.equal(taskRun.status, 'COMPLETED', `Expected task COMPLETED, got ${taskRun.status}`);
    assert.deepStrictEqual(taskRun.output, EXPECTED_OUTPUT);

    console.log(`Hatchet run output: ${JSON.stringify(taskRun.output)}`);
    console.log('Hatchet smoke test passed: COMPLETED with exact expected output.');
  } finally {
    await worker.stop().catch(() => {});
    if (runner && typeof runner.catch === 'function') {
      runner.catch(() => {});
    }
  }
}

async function waitForTerminal(hatchet, ref, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (Date.now() < deadline) {
    last = await hatchet.runs.get(ref);
    if (['COMPLETED', 'FAILED', 'CANCELLED'].includes(last.status)) {
      return last;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(
    `Timed out waiting for Hatchet run to finish (last status: ${last ? last.status : 'unknown'})`
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`Hatchet smoke test failed: ${error && error.message ? error.message : error}`);
    process.exit(1);
  });
