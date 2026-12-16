CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_user_role
        CHECK (role IN ('ADMIN', 'USER'))
);

CREATE TABLE shopping_lists (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL DEFAULT '',
    due_date DATE,
    responsible_user_id INTEGER,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_list_title
        CHECK (length(trim(title)) > 0),

    CONSTRAINT fk_responsible_user
        FOREIGN KEY (responsible_user_id)
        REFERENCES users(id)
        ON DELETE SET NULL
);

CREATE TABLE shopping_list_users (
    shopping_list_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,

    PRIMARY KEY (shopping_list_id, user_id),

    FOREIGN KEY (shopping_list_id)
        REFERENCES shopping_lists(id)
        ON DELETE CASCADE,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE shopping_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shopping_list_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL DEFAULT '',
    quantity TEXT,
    purchased BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_item_name
        CHECK (length(trim(name)) > 0),

    FOREIGN KEY (shopping_list_id)
        REFERENCES shopping_lists(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_lists_responsible_user
    ON shopping_lists(responsible_user_id);

CREATE INDEX idx_list_users_user
    ON shopping_list_users(user_id);

CREATE INDEX idx_items_shopping_list
    ON shopping_items(shopping_list_id);