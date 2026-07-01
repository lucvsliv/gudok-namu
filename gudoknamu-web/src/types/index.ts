export interface Subscription {
  id: number;
  serviceName: string;
  category: string;
  amount: number;
  currency: string;
  billingCycle: string;
  nextBillingDate: string;
  status: string;
  updatedAt: string;
}

export interface PaymentLog {
  id: number;
  amount: number;
  paidAt: string;
}
