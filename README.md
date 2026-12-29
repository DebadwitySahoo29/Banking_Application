# Enterprise Banking Application

An enterprise-level banking management system developed using **Java, Spring Boot, React.js, Spring Security, JWT, Spring Data JPA, and MySQL**.

The application is designed to simplify banking operations for bank employees by providing secure authentication, role-based access control, customer management, KYC verification, account management, financial transactions, and loan processing.

## 🚀 Key Features

### 1. Role-Based Access Control
- **Admin:** Employee management, audit log monitoring, and complete system access.
- **Manager:** KYC verification, loan approval, and account freeze/unfreeze.
- **Clerk:** Customer registration, KYC document uploads, account opening, deposits, withdrawals, transfers, and loan applications.

### 2. Customer & KYC Management
- Register and manage customer information.
- Upload KYC documents.
- Manager approval workflow for KYC verification.
- Open Savings, Current, and Salary accounts after KYC approval.

### 3. Account Management
- Manage different types of bank accounts.
- Maintain minimum balance requirements.
- Freeze and unfreeze accounts.
- Prevent transactions on frozen or closed accounts.

### 4. Banking Transactions
- Deposit money.
- Withdraw money.
- Transfer money between accounts.
- Validate account status and balance before transactions.

### 5. Loan Management
- Submit loan applications.
- Manager approval workflow.
- Calculate EMI based on loan amount, interest rate, and tenure.

### 6. Razorpay Payment Integration
- Integrate Razorpay for loan EMI payments.
- Create payment orders through the backend.
- Verify payment signatures before confirming successful payments.

### 7. Email Notifications
- SMTP-based email integration.
- Customer and employee notifications.
- Transaction success notifications.

### 8. Security
- JWT-based authentication.
- Spring Security integration.
- Role-based authorization.
- Secure REST API endpoints.

## 🛠️ Technology Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3

**Backend**
- Java 17
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- REST APIs

**Database**
- MySQL

**Integrations**
- Razorpay Payment Gateway
- SMTP Email Service
- JWT Authentication

**Tools**
- Git & GitHub
- Postman
- VS Code

## ⚙️ Application Workflow

1. Admin creates and manages bank employees.
2. Clerk registers customers and uploads their KYC documents.
3. Manager reviews and approves KYC documents.
4. Clerk opens a bank account after KYC approval.
5. Customers' banking operations are managed by authorized employees.
6. Loan applications are submitted by employees and approved by managers.
7. Loan EMI payments are processed through Razorpay.

## 🔐 Configuration

Sensitive credentials are managed through environment variables rather than hardcoding them in the source code.

Required configuration includes:
- MySQL database credentials.
- JWT secret.
- SMTP credentials.
- Razorpay API credentials.

Never commit your `.env` file or actual credentials to GitHub.

## 🎯 Project Objective

The main objective of this project is to develop a secure and efficient banking management system that automates daily banking operations, improves employee productivity, maintains transaction security, and simplifies customer and account management.
