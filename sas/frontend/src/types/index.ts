export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at?: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  subscription_status: string;
  subscription_plan: string;
  subscription_end_date?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  full_name?: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface DashboardStats {
  total_users: number;
  active_users: number;
  user_stats: {
    user_id: number;
    username: string;
    email: string;
    full_name?: string;
    is_active: boolean;
    is_superuser: boolean;
    created_at?: string;
    updated_at?: string;
  };
}

export interface ApiError {
  detail: string;
}

// Payment and Subscription types
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: string;
  features: string[];
}

export interface CreateCheckoutSession {
  price_id: string;
  success_url: string;
  cancel_url: string;
}

export interface CheckoutSession {
  session_id: string;
  url: string;
}

export interface SubscriptionStatus {
  status: string;
  plan: string;
  current_period_end?: string;
  cancel_at_period_end: boolean;
}

export interface PaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    exp_month: number;
    exp_year: number;
  };
} 