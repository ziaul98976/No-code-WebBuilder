export interface SubscriptionService {
  getCurrentUserSubscription(userId: string): Promise<{
    subscriptionPlan: string;
    subscriptionStatus: string;
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
  }>;

  canAccessAiFeature(featureName: string): boolean;
}

export class UserSubscriptionService implements SubscriptionService {
  async getCurrentUserSubscription(userId: string) {
    return {
      subscriptionPlan: "pro",
      subscriptionStatus: "active",
      currentPeriodStart: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
      currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30)
    };
  }
  canAccessAiFeature(featureName: string) {
    return true;
  }
}
