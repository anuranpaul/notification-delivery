/**
 * Notification priority levels.
 *
 * Maps to Bull job priority (lower number = higher priority).
 * Bull processes higher-priority jobs first when the worker is busy.
 *
 * ≈ Spring Boot: You'd use @Priority or custom PriorityQueue.
 * Bull handles this natively via the `priority` job option.
 */
export enum Priority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

/**
 * Maps Priority enum values to Bull's numeric priority.
 * Bull uses lower numbers for higher priority.
 */
export const PRIORITY_TO_BULL: Record<Priority, number> = {
  [Priority.CRITICAL]: 1,
  [Priority.HIGH]: 2,
  [Priority.NORMAL]: 3,
  [Priority.LOW]: 4,
};
