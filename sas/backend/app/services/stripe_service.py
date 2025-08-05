import stripe
from typing import Optional, Dict, Any
from datetime import datetime
from app.core.config import settings
from app.models.user import User
from sqlalchemy.orm import Session

# Configure Stripe
stripe.api_key = settings.stripe_secret_key

class StripeService:
    @staticmethod
    def create_customer(user: User, email: str) -> str:
        """Create a Stripe customer for a user"""
        try:
            customer = stripe.Customer.create(
                email=email,
                name=user.full_name or user.username,
                metadata={
                    "user_id": user.id,
                    "username": user.username
                }
            )
            return customer.id
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to create Stripe customer: {str(e)}")

    @staticmethod
    def create_checkout_session(
        customer_id: str,
        price_id: str,
        success_url: str,
        cancel_url: str
    ) -> Dict[str, Any]:
        """Create a Stripe checkout session"""
        try:
            session = stripe.checkout.Session.create(
                customer=customer_id,
                payment_method_types=['card'],
                line_items=[{
                    'price': price_id,
                    'quantity': 1,
                }],
                mode='subscription',
                success_url=success_url,
                cancel_url=cancel_url,
                allow_promotion_codes=True,
            )
            return {
                "session_id": session.id,
                "url": session.url
            }
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to create checkout session: {str(e)}")

    @staticmethod
    def get_subscription(subscription_id: str) -> Optional[Dict[str, Any]]:
        """Get subscription details from Stripe"""
        try:
            subscription = stripe.Subscription.retrieve(subscription_id)
            return {
                "id": subscription.id,
                "status": subscription.status,
                "current_period_end": datetime.fromtimestamp(subscription.current_period_end),
                "cancel_at_period_end": subscription.cancel_at_period_end,
                "plan": subscription.items.data[0].price.id if subscription.items.data else None
            }
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to retrieve subscription: {str(e)}")

    @staticmethod
    def cancel_subscription(subscription_id: str) -> bool:
        """Cancel a subscription"""
        try:
            subscription = stripe.Subscription.modify(
                subscription_id,
                cancel_at_period_end=True
            )
            return subscription.cancel_at_period_end
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to cancel subscription: {str(e)}")

    @staticmethod
    def reactivate_subscription(subscription_id: str) -> bool:
        """Reactivate a subscription"""
        try:
            subscription = stripe.Subscription.modify(
                subscription_id,
                cancel_at_period_end=False
            )
            return not subscription.cancel_at_period_end
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to reactivate subscription: {str(e)}")

    @staticmethod
    def get_customer_payment_methods(customer_id: str) -> list:
        """Get customer's payment methods"""
        try:
            payment_methods = stripe.PaymentMethod.list(
                customer=customer_id,
                type='card'
            )
            return payment_methods.data
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to get payment methods: {str(e)}")

    @staticmethod
    def create_payment_intent(amount: int, currency: str = 'usd', customer_id: Optional[str] = None) -> Dict[str, Any]:
        """Create a payment intent for one-time payments"""
        try:
            intent_data = {
                'amount': amount,
                'currency': currency,
            }
            if customer_id:
                intent_data['customer'] = customer_id

            payment_intent = stripe.PaymentIntent.create(**intent_data)
            return {
                "client_secret": payment_intent.client_secret,
                "id": payment_intent.id
            }
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to create payment intent: {str(e)}")

    @staticmethod
    def get_available_plans() -> list:
        """Get available subscription plans"""
        try:
            prices = stripe.Price.list(
                active=True,
                expand=['data.product']
            )
            
            plans = []
            for price in prices.data:
                if price.type == 'recurring':
                    plans.append({
                        "id": price.id,
                        "name": price.product.name,
                        "price": price.unit_amount,
                        "currency": price.currency,
                        "interval": price.recurring.interval,
                        "features": price.product.metadata.get('features', '').split(',') if price.product.metadata.get('features') else []
                    })
            return plans
        except stripe.error.StripeError as e:
            raise Exception(f"Failed to get plans: {str(e)}")

    @staticmethod
    def handle_webhook(payload: bytes, sig_header: str) -> Dict[str, Any]:
        """Handle Stripe webhook events"""
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, settings.stripe_webhook_secret
            )
            return event
        except ValueError as e:
            raise Exception(f"Invalid payload: {str(e)}")
        except stripe.error.SignatureVerificationError as e:
            raise Exception(f"Invalid signature: {str(e)}")

    @staticmethod
    def update_user_subscription(db: Session, user: User, subscription_data: Dict[str, Any]) -> User:
        """Update user subscription information"""
        try:
            user.subscription_status = subscription_data.get('status', 'inactive')
            user.subscription_end_date = subscription_data.get('current_period_end')
            
            # Map Stripe plan IDs to our plan names
            plan_mapping = {
                'price_basic': 'basic',
                'price_pro': 'pro',
                'price_enterprise': 'enterprise'
            }
            stripe_plan = subscription_data.get('plan')
            user.subscription_plan = plan_mapping.get(stripe_plan, 'free')
            
            db.commit()
            db.refresh(user)
            return user
        except Exception as e:
            db.rollback()
            raise Exception(f"Failed to update user subscription: {str(e)}") 