/**
 * RabbitMQ consumer for restock_events queue.
 * Processes low-stock notifications — logs them and can trigger
 * downstream actions (e.g. email alerts, external ERP calls).
 */

const db = require("../db/postgres");
const mailer = require("../utils/mailer");
const { getChannel } = require("./rabbitmq");

async function sendLowStockNotification(event) {
  if (!event || !event.productId) return;

  const productResult = await db.query(
    `SELECT id, name, stock_quantity, min_stock_threshold
     FROM products WHERE id = $1`,
    [event.productId]
  );

  const product = productResult.rows[0];
  if (!product) {
    console.warn(`[Queue] Low-stock alert skipped: product #${event.productId} not found.`);
    return;
  }

  const recipientResult = await db.query(
    `SELECT DISTINCT email
     FROM users
     WHERE status = 'active'::user_status AND role IN ('admin', 'manager')
       AND email IS NOT NULL`
  );

  const recipients = recipientResult.rows.map((row) => row.email).filter(Boolean);
  if (!recipients.length) {
    console.warn("[Queue] No active admin/manager email recipients available for low-stock alert.");
    return;
  }

  const subject = `Low Stock Alert: ${product.name}`;
  const stockText = `Current stock: ${product.stock_quantity}. Minimum threshold: ${product.min_stock_threshold}.`;
  const text = `Low stock alert for product "${product.name}".\n\n${stockText}\nPriority: ${event.priority || "Low"}.\nPlease review inventory before the next order.`;
  const html = `
    <p><strong>Low stock alert:</strong> "${product.name}"</p>
    <p>${stockText}</p>
    <p><strong>Priority:</strong> ${event.priority || "Low"}</p>
    <p>Please review inventory before the next order.</p>
  `;

  await Promise.all(
    recipients.map((to) =>
      mailer.sendMail({
        to,
        subject,
        text,
        html,
      })
    )
  );
}

async function startConsumer() {
  const channel = getChannel();
  if (!channel) {
    console.warn("Consumer: RabbitMQ channel not available.");
    return;
  }

  console.log("[Queue] Consumer listening on restock_events");

  channel.consume(
    "restock_events",
    async (msg) => {
      if (!msg) return;
      try {
        const event = JSON.parse(msg.content.toString());
        console.log(
          `[Queue] Restock event received — product #${event.productId} | priority: ${event.priority} | stock: ${event.stockQuantity}`
        );

        await sendLowStockNotification(event);
        channel.ack(msg);
      } catch (err) {
        console.error("[Queue] Failed to process restock event:", err.message);
        channel.nack(msg, false, false); // dead-letter without requeue
      }
    },
    { noAck: false }
  );
}

module.exports = { startConsumer, sendLowStockNotification };
