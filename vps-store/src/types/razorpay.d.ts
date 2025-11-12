export interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  image?: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  method?: {
    upi?: 1 | 0;
    card?: 1 | 0;
    netbanking?: 1 | 0;
    wallet?: 1 | 0;
  };
  handler?: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
}

export interface RazorpayCheckoutInstance {
  open(): void;
  on(event: "payment.failed", handler: (response: unknown) => void): void;
  close(): void;
}

export interface RazorpayConstructor {
  new (options: RazorpayCheckoutOptions): RazorpayCheckoutInstance;
}

declare global {
  interface Window {
    Razorpay: RazorpayConstructor;
  }
}
