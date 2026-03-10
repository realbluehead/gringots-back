-- Script d'inicialització de la base de dades Gringots

-- Crear taula d'exemple: usuaris
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inserir dades d'exemple
INSERT INTO users (name, email) VALUES
    ('Harry Potter', 'harry@gringots.com'),
    ('Hermione Granger', 'hermione@gringots.com'),
    ('Ron Weasley', 'ron@gringots.com')
ON CONFLICT (email) DO NOTHING;

-- Crear índex per email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Mostrar les dades inserides
SELECT * FROM users;
