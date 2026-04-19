-- CashFlow Buddy database schema
-- Run this file in PostgreSQL after creating the database.

CREATE TABLE IF NOT EXISTS friends (id SERIAL PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,name VARCHAR(120) NOT NULL,email VARCHAR(255),created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS ix_friends_id ON friends (id);
CREATE INDEX IF NOT EXISTS ix_friends_user_id ON friends (user_id);

CREATE TABLE IF NOT EXISTS expenses (id SERIAL PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,title VARCHAR(150) NOT NULL,amount NUMERIC(12, 2) NOT NULL,category VARCHAR(80),payment_mode VARCHAR(20) NOT NULL DEFAULT 'cash',spent_on DATE NOT NULL DEFAULT CURRENT_DATE,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS ix_expenses_id ON expenses (id);
CREATE INDEX IF NOT EXISTS ix_expenses_user_id ON expenses (user_id);

CREATE TABLE IF NOT EXISTS received_money (id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,amount NUMERIC(12, 2) NOT NULL, received_from VARCHAR(120) NOT NULL, payment_mode VARCHAR(20) NOT NULL, received_on DATE NOT NULL DEFAULT CURRENT_DATE, note VARCHAR(200), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS ix_received_money_id ON received_money (id);
CREATE INDEX IF NOT EXISTS ix_received_money_user_id ON received_money (user_id);

CREATE TABLE IF NOT EXISTS friend_hisab (id SERIAL PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,friend_id INTEGER NOT NULL REFERENCES friends(id) ON DELETE CASCADE,description VARCHAR(150) NOT NULL,amount NUMERIC(12, 2) NOT NULL,category VARCHAR(80),direction VARCHAR(20) NOT NULL,entry_date DATE NOT NULL DEFAULT CURRENT_DATE,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());

CREATE INDEX IF NOT EXISTS ix_friend_hisab_id ON friend_hisab (id);
CREATE INDEX IF NOT EXISTS ix_friend_hisab_user_id ON friend_hisab (user_id);
CREATE INDEX IF NOT EXISTS ix_friend_hisab_friend_id ON friend_hisab (friend_id);
