import React, { useState, useEffect } from 'react';
import { paymentAPI } from '../services/api';
import { SubscriptionStatus, PaymentMethod } from '../types';
import { CreditCard, Calendar, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const Billing: React.FC = () => {
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchBillingData = async () => {
      try {
        const [subscriptionData, paymentMethodsData] = await Promise.all([
          paymentAPI.getSubscriptionStatus(),
          paymentAPI.getPaymentMethods()
        ]);
        setSubscription(subscriptionData);
        setPaymentMethods(paymentMethodsData);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load billing information');
      } finally {
        setLoading(false);
      }
    };

    fetchBillingData();
  }, []);

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? You will lose access at the end of your current billing period.')) {
      return;
    }

    setActionLoading(true);
    try {
      await paymentAPI.cancelSubscription();
      // Refresh subscription data
      const subscriptionData = await paymentAPI.getSubscriptionStatus();
      setSubscription(subscriptionData);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to cancel subscription');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivateSubscription = async () => {
    setActionLoading(true);
    try {
      await paymentAPI.reactivateSubscription();
      // Refresh subscription data
      const subscriptionData = await paymentAPI.getSubscriptionStatus();
      setSubscription(subscriptionData);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reactivate subscription');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'canceled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'past_due':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'canceled':
        return 'bg-red-100 text-red-800';
      case 'past_due':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Billing & Subscription</h1>
        <p className="text-gray-600">Manage your subscription and payment methods.</p>
      </div>

      {/* Subscription Status */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Subscription Status</h2>
        
        {subscription ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getStatusIcon(subscription.status)}
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)} Plan
                  </h3>
                  <p className="text-gray-600">Current subscription</p>
                </div>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(subscription.status)}`}>
                {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
              </span>
            </div>

            {subscription.current_period_end && (
              <div className="flex items-center space-x-2 text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>
                  Next billing date: {new Date(subscription.current_period_end).toLocaleDateString()}
                </span>
              </div>
            )}

            {subscription.cancel_at_period_end && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <span className="text-yellow-800">
                    Your subscription will be canceled at the end of the current billing period.
                  </span>
                </div>
              </div>
            )}

            <div className="flex space-x-4">
              {subscription.status === 'active' && !subscription.cancel_at_period_end && (
                <button
                  onClick={handleCancelSubscription}
                  disabled={actionLoading}
                  className="btn btn-secondary"
                >
                  {actionLoading ? 'Canceling...' : 'Cancel Subscription'}
                </button>
              )}
              
              {subscription.cancel_at_period_end && (
                <button
                  onClick={handleReactivateSubscription}
                  disabled={actionLoading}
                  className="btn btn-primary"
                >
                  {actionLoading ? 'Reactivating...' : 'Reactivate Subscription'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">No active subscription found.</p>
            <button
              onClick={() => window.location.href = '/pricing'}
              className="btn btn-primary"
            >
              View Plans
            </button>
          </div>
        )}
      </div>

      {/* Payment Methods */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Payment Methods</h2>
        
        {paymentMethods.length > 0 ? (
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {method.card?.brand?.toUpperCase()} •••• {method.card?.last4}
                    </p>
                    <p className="text-sm text-gray-600">
                      Expires {method.card?.exp_month}/{method.card?.exp_year}
                    </p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">Default</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No payment methods found.</p>
            <p className="text-sm text-gray-500">
              Payment methods will be added automatically when you subscribe to a plan.
            </p>
          </div>
        )}
      </div>

      {/* Billing History */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Billing History</h2>
        
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">No billing history available.</p>
          <p className="text-sm text-gray-500">
            Your billing history will appear here once you have an active subscription.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Billing; 