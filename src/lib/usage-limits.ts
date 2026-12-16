// Subscription states that include Pro features.
const PRO_STATUSES = ["ACTIVE", "TRIALING"];

interface SubscriptionState {
  status: string;
  currentPeriodEnd: Date | null;
}

// Pro when the subscription is active or trialing and its period hasn't ended.
export function hasProAccess(subscription: SubscriptionState | null, now = new Date()) {
  if (!subscription || !PRO_STATUSES.includes(subscription.status)) return false;
  return !subscription.currentPeriodEnd || subscription.currentPeriodEnd > now;
}
