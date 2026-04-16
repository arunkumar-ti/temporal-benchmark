import { bundleWorkflowCode } from '@temporalio/worker';
import path from 'path';
import fs from 'fs';

async function build() {
  const bundle = await bundleWorkflowCode({
    workflowsPath: path.resolve(__dirname, '../shared/order.workflow.ts'),
  });

  const outputPath = path.resolve(__dirname, './dist/workflow-bundle.js');

  fs.writeFileSync(outputPath, bundle.code);

  console.log('Bundle created successfully');
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});