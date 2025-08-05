import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { paymentAPI } from '../services/api';
import { SubscriptionPlan } from '../types';
import { Check, CreditCard, Zap, Crown } from 'lucide-react';

const Pricing: React.FC = () => {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const data = await paymentAPI.getPlans();
        setPlans(data);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load pricing plans');
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleSubscribe = async (priceId: string) => {
    try {
      const checkoutData = {
        price_id: priceId,
        success_url: `${window.location.origin}/dashboard?success=true`,
        cancel_url: `${window.location.origin}/pricing?canceled=true`
      };

      const session = await paymentAPI.createCheckoutSession(checkoutData);
      window.location.href = session.url;
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create checkout session');
    }
  };

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'basic':
        return <Zap className="w-6 h-6" />;
      case 'pro':
        return <CreditCard className="w-6 h-6" />;
      case 'enterprise':
        return <Crown className="w-6 h-6" />;
      default:
        return <Check className="w-6 h-6" />;
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(price / 100);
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
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Plan</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Select the perfect plan for your needs. All plans include our core features with different usage limits.
        </p>
      </div>

      {/* Current Plan Status */}
      {user && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-blue-900">Current Plan</h3>
              <p className="text-blue-700">
                {user.subscription_plan === 'free' ? 'Free Plan' : `${user.subscription_plan.charAt(0).toUpperCase() + user.subscription_plan.slice(1)} Plan`}
              </p>
            </div>
            <button
              onClick={() => navigate('/billing')}
              className="btn btn-primary"
            >
              Manage Billing
            </button>
          </div>
        </div>
      )}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`card relative ${
              plan.name.toLowerCase() === 'pro' 
                ? 'ring-2 ring-primary-500 scale-105' 
                : ''
            }`}
          >
            {plan.name.toLowerCase() === 'pro' && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-primary-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
            )}

            <div className="text-center mb-6">
              <div className="flex justify-center mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
                  {getPlanIcon(plan.name)}
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <div className="mb-4">
                <span className="text-4xl font-bold text-gray-900">
                  {formatPrice(plan.price, plan.currency)}
                </span>
                <span className="text-gray-600">/{plan.interval}</span>
              </div>
            </div>

            <div className="space-y-4 mb-8">
              {plan.features.map((feature, index) => (
                <div key={index} className="flex items-center">
                  <Check className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleSubscribe(plan.id)}
              className={`w-full btn ${
                plan.name.toLowerCase() === 'pro' 
                  ? 'btn-primary' 
                  : 'btn-secondary'
              }`}
            >
              {user?.subscription_plan === plan.name.toLowerCase() 
                ? 'Current Plan' 
                : 'Subscribe Now'
              }
            </button>
          </div>
        ))}
      </div>

      {/* FAQ Section */}
      <div className="mt-16">
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Can I change my plan anytime?
            </h3>
            <p className="text-gray-600">
              Yes, you can upgrade or downgrade your plan at any time. Changes will be prorated.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Is there a free trial?
            </h3>
            <p className="text-gray-600">
              Yes, all paid plans come with a 14-day free trial. No credit card required to start.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              How do I cancel my subscription?
            </h3>
            <p className="text-gray-600">
              You can cancel anytime from your billing dashboard. Your access continues until the end of your billing period.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              What payment methods do you accept?
            </h3>
            <p className="text-gray-600">
              We accept all major credit cards, debit cards, and digital wallets through our secure payment processor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing; 