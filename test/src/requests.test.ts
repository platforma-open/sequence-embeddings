import { awaitStableState, tplTest } from "@platforma-sdk/test";
import { deepStrictEqual } from "node:assert";
import { resolve } from "node:path";

// Build the workflow first. Rendering a plan requires a backend, but runs no jobs.
tplTest.skipIf(!process.env.PL_ADDRESS)(
  "CPU embedding and stats retries scale RAM while preserving the requested cores",
  async ({ helper }) => {
    const result = await helper.renderTemplate(
      false,
      {
        type: "from-file",
        path: resolve(
          import.meta.dirname,
          "../../workflow/dist/tengo/tpl/test.requests.test.plj.gz",
        ),
      },
      ["attempts"],
      () => ({}),
    );
    const attempts = await awaitStableState(
      result.computeOutput("attempts", (a) => a?.getDataAsJson()),
      30000,
    );
    const GiB = 2 ** 30;
    deepStrictEqual(attempts, {
      embedding: [1, 2, 4].map((factor) => [
        { cpu: 4, ram: factor * 24 * GiB },
        { cpu: 8, ram: factor * 48 * GiB },
      ]),
      stats: [1, 2, 4].map((factor) => [
        { cpu: 1, ram: factor * 4 * GiB },
        { cpu: 2, ram: factor * 15 * GiB },
      ]),
    });
  },
);
