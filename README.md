# NovaCarT

A full-stack e-commerce web application engineered with **Java**, **Spring Boot**, **Spring Security**, **MySQL**, and **React**, containerized with **Docker** and deployed on **AWS EC2**.

---

## Overview

NovaCarT is a production-oriented e-commerce platform designed with a clean layered backend architecture and a modular React single-page frontend. It supports end-to-end customer shopping workflows—from authentication and product discovery to cart management, checkout, order tracking, and payment processing—alongside a role-protected administrative console for catalog, order, user, and revenue management.

---

## Key Features

### Storefront & Customer Experience
- **Authentication & Account Security:** JWT-based stateless authentication, user registration/login, profile management, and password reset flows.
- **Product & Category Discovery:** Dynamic category browsing, product listings, detailed product views, and responsive storefront navigation.
- **Shopping Cart & Checkout:** Persistent user shopping cart with real-time quantity updates and streamlined checkout validation.
- **Orders & Payments:** End-to-end order placement, order history/details tracking, and payment status handling.

### Admin Management Console
- **Analytics Dashboard:** Real-time overview of total users, products, available inventory stock, orders, payments, and revenue metrics.
- **Catalog Administration:** Create, update, and manage product listings and categories with role-based access enforcement (`ADMIN`).
- **Order, Payment & User Operations:** Monitor customer orders, track payment statuses, and manage platform user accounts.

### Production & Engineering Highlights
- **Layered Backend Architecture:** Clear separation of concerns across `controller`, `dto`, `service`, `entity`, `repository`, `security`, `config`, and `exception` packages.
- **Centralized Error Handling & Health Checks:** Global exception mapping (`GlobalExceptionHandler`), dedicated `/api/health` monitoring endpoint (`HealthController`), and frontend React `ErrorBoundary`.
- **Configurable CORS & Environment Profiles:** Externalized origin management (`CorsConfig` via `APP_CORS_ALLOWED_ORIGINS`) and separate `application.properties` / `application-prod.properties` runtime profiles.
- **Automated Test Coverage:** Unit, repository, authorization, and controller integration tests covering authentication, categories, products, cart items, orders, payments, and users.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java, Spring Boot, Spring Security, JWT, Spring Data JPA, Hibernate, Maven |
| **Database** | MySQL 8.4 |
| **Frontend** | React, Vite, React Router, Axios, Modular CSS |
| **DevOps & Deployment** | Docker, Nginx, AWS EC2 (Ubuntu Linux) |
| **Testing** | JUnit 5, Spring Boot Test, MockMvc / Integration Tests |

---

## Project Structure

```text
NovaCarT/
├── src/
│   ├── main/
│   │   ├── java/com/shivamsikarwar/novacart/
│   │   │   ├── config/          # Security, CORS, and Cache configurations
│   │   │   ├── controller/      # REST API & Admin controllers + HealthController
│   │   │   ├── dto/             # Request and Response Data Transfer Objects
│   │   │   ├── entity/          # JPA entities & domain enums
│   │   │   ├── exception/       # GlobalExceptionHandler & custom exceptions
│   │   │   ├── repository/      # Spring Data JPA repositories
│   │   │   ├── security/        # JWT filter & token utilities
│   │   │   └── service/         # Business logic & admin analytics services
│   │   └── resources/
│   │       ├── application.properties
│   │       └── application-prod.properties
│   └── test/                    # Unit, repository, security, and integration tests
├── frontend/
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── api/                 # Axios client configuration
│   │   ├── components/          # Layout, admin, product, and common UI components
│   │   ├── context/             # Authentication state & hooks
│   │   ├── pages/               # Storefront, auth, cart, checkout, order, and admin pages
│   │   ├── routes/              # Public, protected, and admin route guards
│   │   └── styles/              # Modular page and component stylesheets
│   ├── .env.example             # Frontend environment template
│   ├── .dockerignore
│   └── Dockerfile               # Multi-stage frontend build & Nginx container
└── pom.xml
```

---

## Branching Strategy

This repository follows a structured **GitFlow** workflow:
- **`master`** — Stable, production-ready release branch
- **`develop`** — Primary integration branch for completed features
- **`feature/*`** — Isolated feature branches (e.g., `feature/category-redesign`, `feature/authentication`)

---

## Getting Started

### Prerequisites
- **Java 21+** and **Maven** (or `./mvnw`)
- **Node.js 18+** and **npm**
- **MySQL 8.0+** (or Docker)

### 1. Clone the Repository
```bash
git clone [https://github.com/VamshiSikshi/NovaCarT.git](https://github.com/VamshiSikshi/NovaCarT.git)
cd NovaCarT
```

### 2. Backend Setup
Configure the required environment variables (never commit real secrets or `.env` files):

| Variable | Description | Example |
| :--- | :--- | :--- |
| `DB_URL` | JDBC connection URL for MySQL | `jdbc:mysql://localhost:3306/novacart` |
| `DB_USERNAME` | MySQL database username | `novacart_user` |
| `DB_PASSWORD` | MySQL database password | `your_secure_password` |
| `JWT_SECRET` | Base64-encoded signing key (min 256-bit) | `base64_encoded_secret_key` |
| `APP_CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins | `http://localhost:5173` |

Run tests and build the backend:
```bash
./mvnw test
./mvnw clean package -DskipTests
```

Start the Spring Boot application:
```bash
./mvnw spring-boot:run
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
# Update VITE_API_BASE_URL in .env to point to your backend URL (e.g., http://localhost:8080)
npm install
npm run dev
```

---

## Docker Deployment Overview

NovaCarT runs cleanly as a multi-container stack connected on an isolated Docker bridge network:
1. **MySQL Container (`mysql:8.4`):** Persistent database volume initialized for the `novacart` schema.
2. **Backend Container:** Spring Boot JAR executed with production profile (`SPRING_PROFILES_ACTIVE=prod`) and injected runtime environment variables.
3. **Frontend Container (`frontend/Dockerfile`):** Multi-stage Node build served via Nginx, communicating with the Spring Boot API.

### Build Frontend Image
```bash
docker build -t novacart-frontend ./frontend
```

---

## API Overview

| Domain | Base Path | Access |
| :--- | :--- | :--- |
| **Health Check** | `/api/health` | Public |
| **Authentication** | `/api/auth/**` | Public |
| **Categories & Products** | `/api/categories/**`, `/api/products/**` | Public (Read) |
| **Cart, Orders & Payments** | `/api/cart/**`, `/api/orders/**`, `/api/payments/**` | Authenticated (`USER` / `ADMIN`) |
| **Admin Management** | `/api/admin/**` | Restricted (`ADMIN`) |

---

## Author

**Shivam Sikarwar** ([@VamshiSikshi](https://github.com/VamshiSikshi))
