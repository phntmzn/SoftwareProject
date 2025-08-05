from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    password: Optional[str] = None

class UserInDB(UserBase):
    id: int
    is_active: bool
    is_superuser: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    stripe_customer_id: Optional[str] = None
    stripe_subscription_id: Optional[str] = None
    subscription_status: str
    subscription_plan: str
    subscription_end_date: Optional[datetime] = None

    class Config:
        from_attributes = True

class User(UserInDB):
    pass

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# Subscription schemas
class SubscriptionPlan(BaseModel):
    id: str
    name: str
    price: int
    currency: str
    interval: str
    features: list[str]

class CreateCheckoutSession(BaseModel):
    price_id: str
    success_url: str
    cancel_url: str

class CheckoutSession(BaseModel):
    session_id: str
    url: str

class SubscriptionStatus(BaseModel):
    status: str
    plan: str
    current_period_end: Optional[datetime] = None
    cancel_at_period_end: bool = False 