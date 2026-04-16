import { Client, Connection } from "@temporalio/client";
import { orderWorkflow } from "../shared/order.workflow";

async function run() {
  const connection = await Connection.connect({
    address: "localhost:7233",
  });

  const client = new Client({
    connection,
  });

  const TOTAL_WORKFLOWS = 1000;

  console.log(`🚀 Starting ${TOTAL_WORKFLOWS} workflows...`);

  const startTime = Date.now();

  const promises = [];

  for (let i = 0; i < TOTAL_WORKFLOWS; i++) {
    const workflowId = `order-${i}-${Date.now()}`;

    const p = client.workflow.start(orderWorkflow, {
      args: [workflowId],
      taskQueue: "benchmark-queue",
      workflowId,
    });

    promises.push(p);
  }

  await Promise.all(promises);

  const endTime = Date.now();

  console.log(`✅ All workflows started in ${endTime - startTime} ms`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
