# Temporal Benchmark: Runtime Bundling vs Pre-Bundled Workflows

## Overview

This project benchmarks the performance of a Temporal worker under two different workflow execution approaches:

1. **Default SDK Mode (`workflowsPath`)**
   - Workflows are bundled internally by the Temporal SDK at runtime (Webpack-based pipeline).

2. **Pre-Bundled Mode (`workflowBundle`)**
   - Workflows are bundled beforehand using `bundleWorkflowCode()` and then loaded by the worker.

---

## Objective

To compare both approaches across the following metrics:

- CPU Usage
- Memory Consumption
- Activity Execution Duration
- Throughput (activities per second)

---

## Project Structure

```
temporal-benchmark/
│
├── shared/
│   ├── order.workflow.ts
│   ├── order.activities.ts
│
├── benchmark-runner/
│   └── run.ts
│
├── webpack-worker/
│   └── worker.ts   (default SDK mode)
│
├── esbuild-worker/
│   ├── build.ts    (pre-bundling step)
│   └── worker.ts   (pre-bundled worker)
```

---

## Prerequisites

- Node.js (>= 18 recommended)
- Temporal CLI installed

Start Temporal server:

```bash
temporal server start-dev --ui-port 8080 --db-filename cluster.db
```

---

# Execution Flow (VERY IMPORTANT)

The order of execution is critical.

You must follow this sequence strictly to get valid metrics.

---

# PART 1: WEBPACK (DEFAULT SDK)

## Step 1: Start Worker

Run:

```bash
npx ts-node webpack-worker/worker.ts
```

This will:

- Start Temporal worker
- Begin CPU and memory logging
- Wait for workflows to arrive

---

## Step 2: Run Benchmark Load

In a **new terminal**, run:

```bash
npx ts-node benchmark-runner/run.ts
```

This will:

- Trigger multiple workflows
- Generate activity load
- Start system stress

---

## Step 3: Let It Run

- Let the system run for **60–90 seconds**
- This is required for stable metrics

Do NOT stop early.

---

## Step 4: Manually Stop Worker

Press:

```bash
CTRL + C
```

This is very important.

Stopping the worker triggers:

- Aggregation of metrics
- Printing final benchmark summary

---

## Step 5: Capture Output

Example:

```
===== BENCHMARK SUMMARY =====
CPU (ms): { avg: '225.49', max: '1606.76' }
Memory (MB): { avg: '600.89', max: '699.15' }
Activity Duration (ms): { avg: '504.33', max: '801.00' }
Throughput: { totalActivities: 366, activitiesPerSec: '3.26' }
================================
```

---

# PART 2: PRE-BUNDLED (ESBUILD-STYLE)

## Step 1: Build Workflow Bundle

Run:

```bash
npx ts-node esbuild-worker/build.ts
```

This will:

- Bundle workflows using Temporal-compatible bundling
- Output a single bundle file

---

## Step 2: Start Worker

```bash
npx ts-node esbuild-worker/worker.ts
```

This worker:

- Loads pre-built workflow bundle
- Starts metrics logging

---

## Step 3: Run Benchmark Load

In a new terminal:

```bash
npx ts-node benchmark-runner/run.ts
```

---

## Step 4: Let It Run

Wait for **60–90 seconds**

---

## Step 5: Manually Stop Worker

Press:

```bash
CTRL + C
```

This prints:

```
===== ESBUILD (PRE-BUNDLED) =====
CPU (ms): { avg: '108.48', max: '914.26' }
Memory (MB): { avg: '499.83', max: '561.70' }
Activity Duration (ms): { avg: '508.99', max: '801.00' }
Throughput: { totalActivities: 391, activitiesPerSec: '3.25' }
================================
```

---

# How Metrics Are Measured

## CPU

- Measured using `process.cpuUsage()`
- Sampled every second
- Aggregated as average and max

---

## Memory

- Measured using `process.memoryUsage()`
- RSS (Resident Set Size) used
- Converted to MB

---

## Activity Duration

- Measured inside activity wrapper
- Captures execution latency

---

## Throughput

- Counts total executed activities
- Divided by total runtime duration

---

# Important Notes

## 1. Manual Stop is Required

- Metrics are printed ONLY when worker shuts down
- If you do not press `CTRL + C`, no summary will be shown

---

## 2. Run Duration Matters

- Always run for at least **60 seconds**
- Short runs produce inaccurate results

---

## 3. Same Conditions Required

For fair comparison:

- Same concurrency
- Same workflow logic
- Same benchmark load
- Same runtime duration

---

# Summary of Findings

| Metric            | Default (Webpack) | Pre-Bundled |
| ----------------- | ----------------- | ----------- |
| CPU               | High              | Lower       |
| Memory            | Higher            | Lower       |
| Activity Duration | Same              | Same        |
| Throughput        | Same              | Same        |

---

# Key Takeaways

- Pre-bundling reduces CPU and memory overhead
- No impact on throughput or latency
- Runtime bundling introduces extra cost
- Pre-bundling is recommended for production

---

# Final Recommendation

- Use `workflowsPath` for development
- Use `workflowBundle` for production deployments

---

# Notes

This benchmark is conducted under:

- Single worker setup
- Controlled concurrency
- Simulated I/O-bound activities

Results may vary under distributed or CPU-heavy workloads.
