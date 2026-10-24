import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNotifications } from './notificationUtils.js';

test('buildNotifications only includes low-stock related alerts', () => {
  const notifications = buildNotifications([
    { id: 3, message: 'Low stock alert for product "Widget"', created_at: '2026-10-21T10:00:00Z' },
    { id: 2, message: 'Order #102 created by user', created_at: '2026-10-21T09:00:00Z' },
    { id: 1, message: 'Product "Widget" added to Restock Queue', created_at: '2026-10-21T08:00:00Z' },
  ]);

  assert.equal(notifications.length, 2);
  assert.equal(notifications[0].title, 'Low stock alert');
  assert.equal(notifications[0].kind, 'warning');
  assert.equal(notifications[1].title, 'Restock queued');
  assert.equal(notifications[1].kind, 'warning');
});
