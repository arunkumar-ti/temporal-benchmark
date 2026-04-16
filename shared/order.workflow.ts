import { proxyActivities } from "@temporalio/workflow";

type Activities = {
  validateOrder(orderId: string): Promise<void>;
  processPayment(orderId: string): Promise<void>;
  sendNotification(orderId: string): Promise<void>;
};

const { validateOrder, processPayment, sendNotification } =
  proxyActivities<Activities>({
    startToCloseTimeout: "1 minute",
  });

export async function orderWorkflow(orderId: string) {
  await validateOrder(orderId);
  await processPayment(orderId);
  await sendNotification(orderId);
}
