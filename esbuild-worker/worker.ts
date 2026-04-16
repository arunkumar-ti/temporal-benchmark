import { Worker } from "@temporalio/worker";
import * as activities from "../shared/order.activities";

// metrics (same as before)
const metrics = {
  cpu: [] as number[],
  memory: [] as number[],
  activityDurations: [] as number[],
  totalActivities: 0,
  startTime: Date.now(),
};

function wrapActivities(activities: any) {
  const wrapped: any = {};

  for (const key of Object.keys(activities)) {
    wrapped[key] = async (...args: any[]) => {
      const start = Date.now();

      const result = await activities[key](...args);

      const duration = Date.now() - start;

      metrics.activityDurations.push(duration);
      metrics.totalActivities++;

      return result;
    };
  }

  return wrapped;
}

function startMetricsLogger() {
  let lastCpuUsage = process.cpuUsage();

  setInterval(() => {
    const currentCpu = process.cpuUsage(lastCpuUsage);
    lastCpuUsage = process.cpuUsage();

    const memory = process.memoryUsage();

    const cpuMs = (currentCpu.user + currentCpu.system) / 1000;
    const rssMB = memory.rss / 1024 / 1024;

    metrics.cpu.push(cpuMs);
    metrics.memory.push(rssMB);
  }, 1000);
}

function printSummary() {
  const avg = (arr: number[]) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  const max = (arr: number[]) => (arr.length ? Math.max(...arr) : 0);

  const totalTimeSec = (Date.now() - metrics.startTime) / 1000;

  console.log("\n===== ESBUILD (PRE-BUNDLED) =====");

  console.log("CPU (ms):", {
    avg: avg(metrics.cpu).toFixed(2),
    max: max(metrics.cpu).toFixed(2),
  });

  console.log("Memory (MB):", {
    avg: avg(metrics.memory).toFixed(2),
    max: max(metrics.memory).toFixed(2),
  });

  console.log("Activity Duration (ms):", {
    avg: avg(metrics.activityDurations).toFixed(2),
    max: max(metrics.activityDurations).toFixed(2),
  });

  console.log("Throughput:", {
    totalActivities: metrics.totalActivities,
    activitiesPerSec: (metrics.totalActivities / totalTimeSec).toFixed(2),
  });

  console.log("================================\n");
}

async function run() {
  startMetricsLogger();

  const worker = await Worker.create({
    workflowBundle: {
      codePath: require.resolve("./dist/workflow-bundle.js"),
    },
    activities: wrapActivities(activities),
    taskQueue: "benchmark-queue",

    maxConcurrentActivityTaskExecutions: 2,
    maxConcurrentWorkflowTaskExecutions: 2,
  });

  console.log("Worker (pre-bundled) started");

  process.on("SIGINT", async () => {
    await worker.shutdown();
    printSummary();
    process.exit(0);
  });

  await worker.run();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
