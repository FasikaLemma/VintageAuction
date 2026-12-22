# VintageAuction

An online auction platform for vintage items. Sellers list items, buyers bid on them, and winners pay through Chapa. Built as a university team project.

## Features

- Registration with email verification, login with JWT access and refresh tokens, and password reset
- Create, update and browse auctions by category
- Place bids and see the highest bid for each auction
- Notifications, with a WebSocket endpoint for live updates
- Payments through [Chapa](https://chapa.co), with receipts
- Admin pages for payments and categories

## Built with

| Part | Technology |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, Ant Design |
| Backend | Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA |
| Data | PostgreSQL, Redis |

## Run it locally

You need Java 21, Node.js, PostgreSQL and Redis.

**1. Database.** Create a PostgreSQL database called `auction_db`. The backend checks the tables but doesn't create them. For a first local run, set `SPRING_JPA_HIBERNATE_DDL_AUTO=update` to have Hibernate create them.

**2. Environment variables** for the backend:

| Variable | Purpose |
| --- | --- |
| `DB_PASSWORD` | PostgreSQL password |
| `DB_USERNAME` | Optional, defaults to `postgres` |
| `DB_URL` | Optional, defaults to `jdbc:postgresql://localhost:5432/auction_db` |
| `JWT_SECRET` | Base64-encoded key of at least 32 bytes (`openssl rand -base64 32`) |
| `CHAPA_API_KEY` | Chapa test key |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Gmail address and app password used to send email |

**3. Backend**, on http://localhost:8081:

```bash
cd back-end
./mvnw spring-boot:run
```

**4. Frontend**, on http://localhost:5173:

```bash
cd front-end
npm install
npm run dev
```

## Project structure

```
back-end/    Spring Boot REST API
front-end/   React app
```
