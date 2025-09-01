-- Connect in SQL*Plus:

-- Drop tables if they already exist
BEGIN
   EXECUTE IMMEDIATE 'DROP TABLE order_items CASCADE CONSTRAINTS';
   EXECUTE IMMEDIATE 'DROP TABLE orders CASCADE CONSTRAINTS';
   EXECUTE IMMEDIATE 'DROP TABLE products CASCADE CONSTRAINTS';
   EXECUTE IMMEDIATE 'DROP TABLE users CASCADE CONSTRAINTS';
EXCEPTION
   WHEN OTHERS THEN
      NULL; -- ignore if not exists
END;
/

-- USERS TABLE
CREATE TABLE users (
    id            NUMBER PRIMARY KEY,
    name          VARCHAR2(100) NOT NULL,
    email         VARCHAR2(150) UNIQUE NOT NULL,
    password_hash VARCHAR2(255) NOT NULL,
    role          VARCHAR2(20) DEFAULT 'customer',
    created_at    DATE DEFAULT SYSDATE
);

-- SEQUENCE + TRIGGER for USERS
CREATE SEQUENCE users_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_users_id
BEFORE INSERT ON users
FOR EACH ROW
BEGIN
   IF :NEW.id IS NULL THEN
      :NEW.id := users_seq.NEXTVAL;
   END IF;
END;
/

-- PRODUCTS TABLE
CREATE TABLE products (
    id          NUMBER PRIMARY KEY,
    name        VARCHAR2(100) NOT NULL,
    description VARCHAR2(500),
    price       NUMBER(10,2) NOT NULL,
    stock       NUMBER DEFAULT 0,
    category    VARCHAR2(100),
    image_url   VARCHAR2(255),
    created_at  DATE DEFAULT SYSDATE
);

-- SEQUENCE + TRIGGER for PRODUCTS
CREATE SEQUENCE products_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_products_id
BEFORE INSERT ON products
FOR EACH ROW
BEGIN
   IF :NEW.id IS NULL THEN
      :NEW.id := products_seq.NEXTVAL;
   END IF;
END;
/

-- ORDERS TABLE
CREATE TABLE orders (
    id           NUMBER PRIMARY KEY,
    user_id      NUMBER REFERENCES users(id),
    total_amount NUMBER(10,2) NOT NULL,
    status       VARCHAR2(20) DEFAULT 'Pending',
    created_at   DATE DEFAULT SYSDATE
);

-- SEQUENCE + TRIGGER for ORDERS
CREATE SEQUENCE orders_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_orders_id
BEFORE INSERT ON orders
FOR EACH ROW
BEGIN
   IF :NEW.id IS NULL THEN
      :NEW.id := orders_seq.NEXTVAL;
   END IF;
END;
/

-- ORDER_ITEMS TABLE
CREATE TABLE order_items (
    id         NUMBER PRIMARY KEY,
    order_id   NUMBER REFERENCES orders(id),
    product_id NUMBER REFERENCES products(id),
    quantity   NUMBER DEFAULT 1,
    price      NUMBER(10,2) NOT NULL
);

-- SEQUENCE + TRIGGER for ORDER_ITEMS
CREATE SEQUENCE order_items_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_order_items_id
BEFORE INSERT ON order_items
FOR EACH ROW
BEGIN
   IF :NEW.id IS NULL THEN
      :NEW.id := order_items_seq.NEXTVAL;
   END IF;
END;
/
