# CashFlow Backend (FastAPI)

## 1) Install dependencies

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## 2) Configure env

Copy `.env.example` to `.env` and adjust values if needed.

## 3) Start PostgreSQL

```bash
cd database
docker compose up -d
```

## 4) Run API

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

Endpoints:
- `POST /auth/sign-up`
- `POST /auth/sign-in`
- `GET /health`
