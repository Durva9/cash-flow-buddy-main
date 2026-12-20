# 💰 CashFlow Buddy

**Track Expenses. Manage Money. Split with Friends.**

CashFlow Buddy is a full-stack personal expense tracking and money management application that helps users record daily spending, manage money received, and keep track of shared expenses with friends.

The application provides a financial dashboard, expense management, friend-wise balances, and transaction history through a responsive interface.

Built using React, TypeScript, Python, FastAPI, and PostgreSQL, CashFlow Buddy combines a modern frontend with a backend API for storing and managing financial records.

## ✨ Features

### 📊 Financial Dashboard
- View total expenses.
- Monitor the amount you owe others.
- Track the amount others owe you.
- View individual friend balances.
- Access expense and friend management through quick actions.
- Get an overview of your financial activity.

### 💸 Expense Management
- Add daily expenses with descriptions and amounts.
- Categorize expenses into:
  - Food
  - Transport
  - Shopping
  - Entertainment
  - Bills
  - Health
  - Education
  - Other
- Select payment mode:
  - Cash
  - Online
- Record expense dates.
- View total spending.
- View total number of expenses.
- Analyze spending by category.
- Compare cash and online spending.
- Delete expense records.

### 👥 Friend Management
- Add friends using their names.
- Optionally save their email addresses.
- View your friends list.
- Open individual friend accounts.
- View outstanding balances for each friend.
- Manage shared financial transactions.

### 🤝 Friend Hisab (Settlement Tracking)
Keep track of money exchanged between you and your friends.

- Record transactions for individual friends.
- Specify transaction descriptions.
- Add amounts and categories.
- Record transaction dates.
- Choose between:
  - **You Owe:** Money you need to pay your friend.
  - **Owed to You:** Money your friend needs to pay you.
- View transaction history.
- Delete individual transaction records.
- Calculate balances separately for each friend.

### 💵 Money Received
- Record money received from other people.
- Enter the sender's name.
- Specify the amount received.
- Select cash or online payment mode.
- Record the date of receipt.
- Add optional transaction notes.
- View received-money history.
- Delete received-money entries.

### 🔐 Authentication
The backend provides authentication endpoints for:
- User registration.
- User login.
- Email validation.
- Password hashing using PBKDF2-SHA256.
- JWT access-token generation.
- Configurable token expiration.

### 📱 Responsive Interface
- Built with React and TypeScript.
- Mobile-friendly layouts.
- Bottom navigation.
- Reusable UI components.
- Lucide icons.
- Interactive forms and transaction lists.
- Consistent financial dashboard design.

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | User interface |
| TypeScript | Type-safe development |
| Vite | Development server and build tool |
| TanStack Router | File-based routing |
| Tailwind CSS 4 | Styling and responsive layouts |
| Radix UI | Accessible UI components |
| shadcn/ui | Reusable interface components |
| React Query | Server-state management |
| Recharts | Chart components |
| Lucide React | Icons |
| Capacitor | Mobile application integration support |

### Backend

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | REST API development |
| PostgreSQL | Relational database |
| SQLAlchemy | Database ORM |
| Psycopg2 | PostgreSQL connectivity |
| python-jose | JWT token generation |
| Passlib | Password hashing utilities |
| Pydantic | Request validation |
| python-dotenv | Environment configuration |
| Uvicorn | ASGI server |

## 📂 Project Structure

```text
cash-flow-buddy-main/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── auth.py              # Password hashing and JWT
│   │   ├── database.py          # Database connection
│   │   ├── main.py              # FastAPI routes
│   │   ├── models.py            # SQLAlchemy models
│   │   └── schemas.py           # Pydantic schemas
│   │
│   ├── .env.example
│   ├── requirements.txt
│   └── README.md
│
├── database/
│   ├── docker-compose.yml       # PostgreSQL Docker setup
│   └── schema.sql               # Database schema reference
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   └── BottomNav.tsx
│   │   │
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── auth-api.ts
│   │   │   └── utils.ts
│   │   │
│   │   ├── routes/
│   │   │   ├── __root.tsx
│   │   │   ├── index.tsx
│   │   │   ├── dashboard.tsx
│   │   │   ├── expenses.tsx
│   │   │   ├── friends.tsx
│   │   │   ├── friends.$friendId.tsx
│   │   │   ├── profile.tsx
│   │   │   ├── sign-in.tsx
│   │   │   └── sign-up.tsx
│   │   │
│   │   ├── main.tsx
│   │   ├── router.tsx
│   │   └── styles.css
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── capacitor.config.ts
├── components.json
├── bun.lockb
├── bunfig.toml
└── README.md
```

## 🚀 Installation and Setup

### Prerequisites

Install the following:

- Python 3.10 or higher
- Node.js and npm
- PostgreSQL 16 or Docker Desktop
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Durva9/cash-flow-buddy-main.git
```

### 2. Navigate to the Project

```bash
cd cash-flow-buddy-main
```

## 🐘 Database Setup

### 3. Start PostgreSQL Using Docker

The project includes a Docker Compose configuration.

From the project root, run:

```bash
cd database
docker compose up -d
```

This starts PostgreSQL with the following development configuration:

| Setting | Value |
|---|---|
| Database | `cashflow` |
| Username | `postgres` |
| Password | `postgres` |
| Port | `5432` |

Return to the project root:

```bash
cd ..
```

You can also use an existing PostgreSQL installation by configuring its connection details in the backend environment file.

## 🐍 Backend Setup

### 4. Navigate to Backend

```bash
cd backend
```

### 5. Create a Virtual Environment

**Windows:**

```bash
python -m venv venv
venv\Scripts\activate
```

**macOS / Linux:**

```bash
python3 -m venv venv
source venv/bin/activate
```

### 6. Install Dependencies

```bash
pip install -r requirements.txt
```

### 7. Configure Environment Variables

Copy `.env.example` to `.env`.

**Windows:**

```powershell
copy .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Update the configuration if necessary:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cashflow
SECRET_KEY=replace-with-a-strong-random-secret
ACCESS_TOKEN_EXPIRE_MINUTES=60
FRONTEND_ORIGIN=http://localhost:8080
```

Use a strong, unique secret key for your own environment.

### 8. Start the Backend Server

From the `backend` directory:

```bash
uvicorn app.main:app --reload --port 8000
```

The backend runs at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

Health check:

```text
http://localhost:8000/health
```

## ⚛️ Frontend Setup

### 9. Open a New Terminal

Navigate to the frontend directory:

```bash
cd frontend
```

### 10. Install Dependencies

```bash
npm install
```

### 11. Configure Frontend Environment Variables

Create a `.env` file using `.env.example`.

```env
VITE_API_URL=http://localhost:8000
VITE_MOBILE_API_URL=http://192.168.51.155:8000
```

The mobile API URL is an example LAN address. Change it to the IP address of the machine running your backend when using a physical mobile device.

### 12. Start the Frontend

```bash
npm run dev
```

Vite will display the local development URL in the terminal. Open that URL in your browser.

The frontend and backend should both be running while using the application.

## 📖 How to Use

1. Start PostgreSQL.
2. Start the FastAPI backend.
3. Start the React frontend.
4. Open the application in your browser.
5. Navigate to the Dashboard.
6. Open **My Expenses** to record your spending.
7. Select **My Friends** to add friends.
8. Open a friend's account to record shared transactions.
9. Choose whether you owe money or are owed money.
10. Review individual balances on the Dashboard.
11. Use the Profile section to manage received-money records.

## 🔌 API Reference

The backend exposes REST API endpoints for managing financial records.

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check backend status |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/sign-up` | Register a user |
| POST | `/auth/sign-in` | Log in a user |

### Friends

| Method | Endpoint | Description |
|---|---|---|
| POST | `/friends` | Add a friend |
| GET | `/friends` | Retrieve friends |

### Expenses

| Method | Endpoint | Description |
|---|---|---|
| POST | `/expenses` | Add an expense |
| GET | `/expenses` | Retrieve expenses |
| DELETE | `/expenses/{expense_id}` | Delete an expense |

### Received Money

| Method | Endpoint | Description |
|---|---|---|
| POST | `/received-money` | Record money received |
| GET | `/received-money` | Retrieve received-money records |
| DELETE | `/received-money/{entry_id}` | Delete a received-money record |

### Friend Hisab

| Method | Endpoint | Description |
|---|---|---|
| POST | `/friend-hisab` | Add a friend transaction |
| GET | `/friend-hisab/{friend_id}` | Retrieve a friend's transactions |
| DELETE | `/friend-hisab/{entry_id}` | Delete a transaction |
| GET | `/friend-balances` | Retrieve friend-wise balances |

## 🗄️ Database Design

CashFlow Buddy uses PostgreSQL and SQLAlchemy.

The database models include:

| Table | Description |
|---|---|
| `users` | Stores user account details |
| `friends` | Stores friend information |
| `expenses` | Stores expense records |
| `received_money` | Stores money received |
| `friend_hisab` | Stores shared transactions |

The backend creates SQLAlchemy tables during application startup.

The `database/schema.sql` file also provides a reference schema for the financial tables.

## 🔄 Application Workflow

1. The user opens the CashFlow Buddy frontend.
2. The frontend communicates with the FastAPI backend.
3. The backend retrieves or stores financial records in PostgreSQL.
4. Expense records are used to calculate total spending and category summaries.
5. Friend transactions are grouped by friend.
6. The backend calculates separate amounts for `you_owe` and `owed_to_you`.
7. The dashboard displays the resulting financial summaries.

## 🔒 Security Notes

- Passwords are hashed using PBKDF2-HMAC-SHA256.
- JWT tokens are generated for registration and login.
- Pydantic validates incoming request data.
- PostgreSQL stores application records.
- CORS is configured for local development.

**Important development limitation:** The current financial-record endpoints use a hardcoded default user rather than validating the JWT token to identify the signed-in user. The frontend also does not currently send authorization headers with API requests. Registration and login endpoints exist, but complete multi-user authentication and authorization are not integrated into the financial-record workflows.

Before production deployment:
- Implement JWT verification on protected endpoints.
- Associate each request with the authenticated user.
- Remove the hardcoded default account.
- Replace development secrets.
- Restrict CORS to trusted frontend origins.
- Use HTTPS.
- Add proper authorization checks for all financial records.

## ⚠️ Current Limitations

- Full multi-user authorization is not yet implemented.
- The sign-in and sign-up frontend routes currently redirect to the Profile page rather than providing complete authentication forms.
- The financial dashboard displays expense totals and friend balances but does not yet provide a complete analytics chart system.
- Expense records support deletion but not editing.
- Friend records do not currently have delete or edit endpoints.
- Received-money records are managed through the backend API and Profile interface.
- Friend balances are calculated from recorded transactions; the application does not process actual payments.
- Mobile support has configuration through Capacitor, but a complete native mobile release process is not included.

## 🔮 Future Enhancements

- Complete JWT-based authentication.
- Multi-user financial data isolation.
- Monthly and yearly spending analytics.
- Interactive expense charts.
- Edit and update transaction records.
- Friend deletion and management.
- Export financial reports to CSV or PDF.
- Recurring expense tracking.
- Payment reminders.
- Expense splitting among multiple friends.
- Cloud deployment.
- Complete Android and iOS application builds.
- Dark mode and additional themes.

## 🎯 Learning Objectives

This project demonstrates practical implementation of:

- Full-stack web development.
- React and TypeScript.
- FastAPI REST API development.
- PostgreSQL database integration.
- SQLAlchemy ORM.
- Pydantic validation.
- Password hashing.
- JWT token generation.
- CRUD operations.
- Financial calculations.
- Expense categorization.
- Friend-wise balance tracking.
- Responsive frontend development.
- Frontend and backend integration.
- Docker-based database setup.


⭐ If you find this project useful, consider giving the repository a star!
