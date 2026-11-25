CREATE TABLE IF NOT EXISTS works (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  cover_path VARCHAR(512),
  INDEX works_title (title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS authors (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  biography TEXT,
  INDEX authors_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS work_authors (
  work_id INT UNSIGNED NOT NULL,
  author_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (work_id, author_id),
  INDEX work_authors_author (author_id),
  FOREIGN KEY (work_id) REFERENCES works (id),
  FOREIGN KEY (author_id) REFERENCES authors (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS editions (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  work_id INT UNSIGNED NOT NULL,
  isbn VARCHAR(13) CHARACTER SET ascii COLLATE ascii_bin UNIQUE,
  publisher VARCHAR(255),
  publication_year SMALLINT UNSIGNED,
  language_code VARCHAR(16) NOT NULL,
  INDEX editions_work_language (work_id, language_code),
  FOREIGN KEY (work_id) REFERENCES works (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS readers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  display_name VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS reading_entries (
  reader_id INT UNSIGNED NOT NULL,
  work_id INT UNSIGNED NOT NULL,
  status ENUM('want_to_read', 'reading', 'read') NOT NULL DEFAULT 'want_to_read',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (reader_id, work_id),
  INDEX reading_entries_reader_status (reader_id, status, updated_at),
  FOREIGN KEY (reader_id) REFERENCES readers (id),
  FOREIGN KEY (work_id) REFERENCES works (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
