export async function validateOrder(orderId: string) {
  await sleep(500);
}

export async function processPayment(orderId: string) {
  await sleep(800);
}

export async function sendNotification(orderId: string) {
  await sleep(600);
}

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}
