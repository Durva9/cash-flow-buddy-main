from datetime import date

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SignUpRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class SignInRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class FriendCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr | None = None


class FriendResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    email: EmailStr | None = None


class ExpenseCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    amount: float = Field(gt=0)
    category: str | None = Field(default=None, max_length=80)
    payment_mode: str = Field(pattern="^(cash|online)$")
    spent_on: date


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    title: str
    amount: float
    category: str | None = None
    payment_mode: str
    spent_on: date


class ReceivedMoneyCreateRequest(BaseModel):
    amount: float = Field(gt=0)
    received_from: str = Field(min_length=1, max_length=120)
    payment_mode: str = Field(pattern="^(cash|online)$")
    received_on: date
    note: str | None = Field(default=None, max_length=200)


class ReceivedMoneyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    amount: float
    received_from: str
    payment_mode: str
    received_on: date
    note: str | None = None


class FriendHisabCreateRequest(BaseModel):
    friend_id: int
    description: str = Field(min_length=1, max_length=150)
    amount: float = Field(gt=0)
    category: str | None = Field(default=None, max_length=80)
    direction: str = Field(pattern="^(you_owe|owed_to_you)$")
    entry_date: date


class FriendHisabResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    friend_id: int
    description: str
    amount: float
    category: str | None = None
    direction: str
    entry_date: date


class FriendBalanceResponse(BaseModel):
    friend_id: int
    friend_name: str
    you_owe: float
    owed_to_you: float
