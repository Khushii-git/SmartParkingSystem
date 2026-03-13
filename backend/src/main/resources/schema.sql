CREATE TABLE IF NOT EXISTS users (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  email          VARCHAR(100) UNIQUE NOT NULL,
  password       VARCHAR(255) NOT NULL,
  contact_number VARCHAR(15) NOT NULL,
  role           ENUM('USER', 'ADMIN') DEFAULT 'USER',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS parking_areas (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(100) NOT NULL,
  location     VARCHAR(200),
  total_slots  INT NOT NULL
);

CREATE TABLE IF NOT EXISTS parking_slots (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  area_id       BIGINT NOT NULL,
  slot_number   VARCHAR(10) NOT NULL,
  vehicle_type  ENUM('BIKE', 'CAR', 'TRUCK') NOT NULL,
  status        ENUM('AVAILABLE', 'RESERVED', 'OCCUPIED') DEFAULT 'AVAILABLE',
  rate_per_hour DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (area_id) REFERENCES parking_areas(id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id          BIGINT NOT NULL,
  slot_id          BIGINT NOT NULL,
  vehicle_number   VARCHAR(20) NOT NULL,
  booked_duration  INT NOT NULL,
  booking_time     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  entry_time       TIMESTAMP NULL,
  exit_time        TIMESTAMP NULL,
  upfront_amount   DECIMAL(10,2) NOT NULL,
  overstay_amount  DECIMAL(10,2) DEFAULT 0.00,
  total_amount     DECIMAL(10,2) NOT NULL,
  booking_date     DATE NOT NULL,
  status           ENUM('PENDING','ACTIVE','COMPLETED','CANCELLED') DEFAULT 'PENDING',
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (slot_id) REFERENCES parking_slots(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id     BIGINT NOT NULL,
  amount         DECIMAL(10,2) NOT NULL,
  payment_type   ENUM('UPFRONT','OVERSTAY') NOT NULL,
  payment_mode   ENUM('UPI','CASH','CARD') NOT NULL,
  paid_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id)
);
