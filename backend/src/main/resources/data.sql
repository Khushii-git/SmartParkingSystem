-- Cleanup data if rerun
DELETE FROM payments;
DELETE FROM bookings;
DELETE FROM parking_slots;
DELETE FROM parking_areas;
DELETE FROM users;

-- Reset Auto Increment
ALTER TABLE payments AUTO_INCREMENT = 1;
ALTER TABLE bookings AUTO_INCREMENT = 1;
ALTER TABLE parking_slots AUTO_INCREMENT = 1;
ALTER TABLE parking_areas AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 1;

-- Seed data
-- Password is 'password' encoded using BCrypt ($2a$10$hashed is just sample, generating a real one is better but the prompt specified '$2a$10$hashed')
-- Real bcrypt hash for 'password' is: $2a$10$X1jVp2XU5b...
-- $2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HCGKKsjOU/7A1L15yFfK. (bcrypt for 'password123')
INSERT INTO users (id, name, email, password, contact_number, role, created_at) VALUES
  (1,'Admin Khushi','admin@parking.com','$2a$10$etjp4CUeCbc3hk/BZoipb.ojbqnCC11bJIHWSeEgbZ4VIwX0f9t86','9999900000','ADMIN',CURRENT_TIMESTAMP);
 

INSERT INTO parking_areas (id, name, location, total_slots) VALUES 
(1,'City Mall Parking','City Mall, MG Road',50),
(2,'YCCE Parking','Hingna Road, Nagpur',35);

INSERT INTO parking_slots (area_id,slot_number,vehicle_type,status,rate_per_hour) VALUES
  (1,'A1','BIKE','AVAILABLE',15),(1,'A2','BIKE','AVAILABLE',15),
  (1,'B1','CAR','AVAILABLE',30),(1,'B2','CAR','AVAILABLE',30),
  (1,'B7','CAR','AVAILABLE',30),(1,'B8','CAR','AVAILABLE',30),
  (1,'C1','TRUCK','AVAILABLE',60),(1,'C2','TRUCK','AVAILABLE',60),
  (1,'M_B1','BIKE','AVAILABLE',15),(1,'M_B2','BIKE','AVAILABLE',15),
  (1,'M_B3','BIKE','AVAILABLE',15),(1,'M_B4','BIKE','AVAILABLE',15),
  (1,'M_B5','BIKE','AVAILABLE',15),(1,'M_B6','BIKE','AVAILABLE',15),
  (1,'M_B7','BIKE','AVAILABLE',15),
  (1,'M_C1','CAR','AVAILABLE',30),(1,'M_C2','CAR','AVAILABLE',30),
  (1,'M_C3','CAR','AVAILABLE',30),(1,'M_C4','CAR','AVAILABLE',30),
  (1,'M_C5','CAR','AVAILABLE',30),(1,'M_C6','CAR','AVAILABLE',30),
  (1,'M_C7','CAR','AVAILABLE',30),
  (1,'M_T1','TRUCK','AVAILABLE',60),(1,'M_T2','TRUCK','AVAILABLE',60),
  (1,'M_T3','TRUCK','AVAILABLE',60),(1,'M_T4','TRUCK','AVAILABLE',60),
  (1,'M_T5','TRUCK','AVAILABLE',60),(1,'M_T6','TRUCK','AVAILABLE',60),

  (2,'Y_B1','BIKE','AVAILABLE',15),(2,'Y_B2','BIKE','AVAILABLE',15),
  (2,'Y_B3','BIKE','AVAILABLE',15),(2,'Y_B4','BIKE','AVAILABLE',15),
  (2,'Y_B5','BIKE','AVAILABLE',15),(2,'Y_B6','BIKE','AVAILABLE',15),
  (2,'Y_B7','BIKE','AVAILABLE',15),(2,'Y_B8','BIKE','AVAILABLE',15),
  (2,'Y_B9','BIKE','AVAILABLE',15),(2,'Y_B10','BIKE','AVAILABLE',15),
  (2,'Y_B11','BIKE','AVAILABLE',15),(2,'Y_B12','BIKE','AVAILABLE',15),
  (2,'Y_B13','BIKE','AVAILABLE',15),(2,'Y_B14','BIKE','AVAILABLE',15),
  (2,'Y_B15','BIKE','AVAILABLE',15),
  (2,'Y_C1','CAR','AVAILABLE',30),(2,'Y_C2','CAR','AVAILABLE',30),
  (2,'Y_C3','CAR','AVAILABLE',30),(2,'Y_C4','CAR','AVAILABLE',30),
  (2,'Y_C5','CAR','AVAILABLE',30),(2,'Y_C6','CAR','AVAILABLE',30),
  (2,'Y_C7','CAR','AVAILABLE',30),(2,'Y_C8','CAR','AVAILABLE',30),
  (2,'Y_C9','CAR','AVAILABLE',30),(2,'Y_C10','CAR','AVAILABLE',30),
  (2,'Y_C11','CAR','AVAILABLE',30),(2,'Y_C12','CAR','AVAILABLE',30),
  (2,'Y_C13','CAR','AVAILABLE',30),(2,'Y_C14','CAR','AVAILABLE',30),
  (2,'Y_C15','CAR','AVAILABLE',30),
  (2,'Y_T1','TRUCK','AVAILABLE',60),(2,'Y_T2','TRUCK','AVAILABLE',60),
  (2,'Y_T3','TRUCK','AVAILABLE',60),(2,'Y_T4','TRUCK','AVAILABLE',60),
  (2,'Y_T5','TRUCK','AVAILABLE',60);
