import os

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import models, schemas
from .auth import create_access_token, hash_password, verify_password
from .database import Base, engine, get_db

load_dotenv()

app = FastAPI(title="CashFlow Auth API")

frontend_origins_raw = os.getenv("FRONTEND_ORIGIN", "http://localhost:8080,http://localhost:8081")
frontend_origins = [origin.strip() for origin in frontend_origins_raw.split(",") if origin.strip()]
for mobile_origin in ("capacitor://localhost", "http://localhost", "https://localhost"):
    if mobile_origin not in frontend_origins:
        frontend_origins.append(mobile_origin)
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_origin_regex=r"^(capacitor://localhost|https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)
DEFAULT_USER_NAME = "Durva"
DEFAULT_USER_EMAIL = "durva@cashflow.local"
DEFAULT_USER_PASSWORD = "durva-local"


def get_single_user(db: Session) -> models.User:
    user = db.query(models.User).filter(models.User.email == DEFAULT_USER_EMAIL).first()
    if user:
        return user

    user = models.User(
        full_name=DEFAULT_USER_NAME,
        email=DEFAULT_USER_EMAIL,
        password_hash=hash_password(DEFAULT_USER_PASSWORD),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/auth/sign-up", response_model=schemas.AuthResponse, status_code=status.HTTP_201_CREATED)
def sign_up(payload: schemas.SignUpRequest, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == payload.email.lower()).first()
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = models.User(
        full_name=payload.full_name.strip(),
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=str(user.id))
    return {"access_token": token, "user": user}


@app.post("/auth/sign-in", response_model=schemas.AuthResponse)
def sign_in(payload: schemas.SignInRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(subject=str(user.id))
    return {"access_token": token, "user": user}


@app.post("/friends", response_model=schemas.FriendResponse, status_code=status.HTTP_201_CREATED)
def create_friend(payload: schemas.FriendCreateRequest, db: Session = Depends(get_db)):
    user = get_single_user(db)
    friend = models.Friend(user_id=user.id, name=payload.name.strip(), email=payload.email)
    db.add(friend)
    db.commit()
    db.refresh(friend)
    return friend


@app.get("/friends", response_model=list[schemas.FriendResponse])
def list_friends(db: Session = Depends(get_db)):
    user = get_single_user(db)
    return (
        db.query(models.Friend)
        .filter(models.Friend.user_id == user.id)
        .order_by(models.Friend.created_at.desc())
        .all()
    )


@app.post("/expenses", response_model=schemas.ExpenseResponse, status_code=status.HTTP_201_CREATED)
def create_expense(payload: schemas.ExpenseCreateRequest, db: Session = Depends(get_db)):
    user = get_single_user(db)

    expense = models.Expense(
        user_id=user.id,
        title=payload.title.strip(),
        amount=payload.amount,
        category=payload.category.strip() if payload.category else None,
        payment_mode=payload.payment_mode,
        spent_on=payload.spent_on,
    )
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@app.get("/expenses", response_model=list[schemas.ExpenseResponse])
def list_expenses(db: Session = Depends(get_db)):
    user = get_single_user(db)
    return (
        db.query(models.Expense)
        .filter(models.Expense.user_id == user.id)
        .order_by(models.Expense.created_at.desc())
        .all()
    )


@app.delete("/expenses/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    user = get_single_user(db)
    expense = (
        db.query(models.Expense)
        .filter(models.Expense.id == expense_id, models.Expense.user_id == user.id)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")

    db.delete(expense)
    db.commit()


@app.post("/received-money", response_model=schemas.ReceivedMoneyResponse, status_code=status.HTTP_201_CREATED)
def create_received_money(payload: schemas.ReceivedMoneyCreateRequest, db: Session = Depends(get_db)):
    user = get_single_user(db)

    entry = models.ReceivedMoney(
        user_id=user.id,
        amount=payload.amount,
        received_from=payload.received_from.strip(),
        payment_mode=payload.payment_mode,
        received_on=payload.received_on,
        note=payload.note.strip() if payload.note else None,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@app.get("/received-money", response_model=list[schemas.ReceivedMoneyResponse])
def list_received_money(db: Session = Depends(get_db)):
    user = get_single_user(db)
    return (
        db.query(models.ReceivedMoney)
        .filter(models.ReceivedMoney.user_id == user.id)
        .order_by(models.ReceivedMoney.created_at.desc())
        .all()
    )


@app.delete("/received-money/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_received_money(entry_id: int, db: Session = Depends(get_db)):
    user = get_single_user(db)
    entry = (
        db.query(models.ReceivedMoney)
        .filter(models.ReceivedMoney.id == entry_id, models.ReceivedMoney.user_id == user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Received money entry not found")

    db.delete(entry)
    db.commit()


@app.post("/friend-hisab", response_model=schemas.FriendHisabResponse, status_code=status.HTTP_201_CREATED)
def create_friend_hisab(payload: schemas.FriendHisabCreateRequest, db: Session = Depends(get_db)):
    user = get_single_user(db)
    friend = (
        db.query(models.Friend)
        .filter(models.Friend.id == payload.friend_id, models.Friend.user_id == user.id)
        .first()
    )
    if not friend:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Friend not found")

    entry = models.FriendHisab(
        user_id=user.id,
        friend_id=payload.friend_id,
        description=payload.description.strip(),
        amount=payload.amount,
        category=payload.category.strip() if payload.category else None,
        direction=payload.direction,
        entry_date=payload.entry_date,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@app.get("/friend-hisab/{friend_id}", response_model=list[schemas.FriendHisabResponse])
def list_friend_hisab(friend_id: int, db: Session = Depends(get_db)):
    user = get_single_user(db)
    return (
        db.query(models.FriendHisab)
        .filter(models.FriendHisab.user_id == user.id, models.FriendHisab.friend_id == friend_id)
        .order_by(models.FriendHisab.entry_date.desc(), models.FriendHisab.created_at.desc())
        .all()
    )


@app.delete("/friend-hisab/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_friend_hisab(entry_id: int, db: Session = Depends(get_db)):
    user = get_single_user(db)
    entry = (
        db.query(models.FriendHisab)
        .filter(models.FriendHisab.id == entry_id, models.FriendHisab.user_id == user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Hisab entry not found")

    db.delete(entry)
    db.commit()


@app.get("/friend-balances", response_model=list[schemas.FriendBalanceResponse])
def list_friend_balances(db: Session = Depends(get_db)):
    user = get_single_user(db)
    friends = db.query(models.Friend).filter(models.Friend.user_id == user.id).all()
    output: list[schemas.FriendBalanceResponse] = []

    for friend in friends:
        entries = (
            db.query(models.FriendHisab)
            .filter(models.FriendHisab.user_id == user.id, models.FriendHisab.friend_id == friend.id)
            .all()
        )
        you_owe = sum(float(entry.amount) for entry in entries if entry.direction == "you_owe")
        owed_to_you = sum(float(entry.amount) for entry in entries if entry.direction == "owed_to_you")
        output.append(
            schemas.FriendBalanceResponse(
                friend_id=friend.id,
                friend_name=friend.name,
                you_owe=you_owe,
                owed_to_you=owed_to_you,
            )
        )

    return output
