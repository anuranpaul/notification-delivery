/**
 * Lifecycle status of a notification delivery attempt.
 *
 * State machine:
 *   QUEUED → DISPATCHED → DELIVERED
 *                       → FAILED → (retry) → DISPATCHED
 *                       → FAILED → (exhausted) → DLQ
 *                       → BOUNCED (via webhook)
 */
export enum DeliveryStatus {
  /** Initial state — job published to Bull queue */
  QUEUED = 'QUEUED',

  /** Dispatcher has picked up the job and sent it to a channel worker */
  DISPATCHED = 'DISPATCHED',

  /** Provider confirmed successful delivery */
  DELIVERED = 'DELIVERED',

  /** Provider reported a bounce (via webhook) */
  BOUNCED = 'BOUNCED',

  /** Channel worker encountered an error (may be retried) */
  FAILED = 'FAILED',

  /** All retry attempts exhausted — moved to dead letter queue */
  DLQ = 'DLQ',
}
