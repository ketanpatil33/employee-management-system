# Employee Management System

A modern Angular dashboard for managing employee records, department insights, hiring trends, and payroll summaries.

## Brand

**TTD Logistics Pvt. Ltd**  
Employee Management System

## Features

- Secure login flow with route guards
- Dashboard with employee stats, department donut chart, and hiring trend line chart
- Employee list with search, department filter, sorting, pagination, edit, and delete actions
- Employee form for creating and updating records
- Profile fields including name, email, and phone number
- Responsive UI built with Angular Material
- Local fallback storage when the mock API is unavailable
- Navy and teal themed company dashboard design

## Tech Stack

- Angular 17
- Angular Material
- Chart.js
- RxJS
- TypeScript
- JSON Server compatible mock data

## Project Structure

```text
src/app
├── auth
├── core
│   ├── guards
│   ├── models
│   └── services
├── employees
│   ├── employee-form
│   └── employee-list
└── shared
    ├── dashboard
    └── delete-confirm-dialog
```

## Getting Started

Install dependencies:

```bash
npm install
```

Start the Angular development server:

```bash
npm start
```

Open the app:

```text
http://localhost:4200
```

## Optional Mock API

The app can work with `Db.json` through JSON Server on port `3000`.

Run:

```bash
npx json-server --watch Db.json --port 3000
```

API base URL:

```text
http://localhost:3000
```

If the API is not running, the app uses local browser storage as a fallback.

## Login

Use any username and any password with at least 6 characters.

Example:

```text
Username: admin
Password: admin123
```

## Available Scripts

```bash
npm start
```

Runs the app in development mode.

```bash
npm run build
```

Builds the project for production.

```bash
npm test
```

Runs Angular unit tests.

## Build

Create a production build:

```bash
npm run build
```

Build output is generated in:

```text
dist/employee-management-system
```

## Screens

- Login
- Dashboard
- Employee List
- Add Employee
- Edit Employee

## Notes

- Environment API URL is configured in `src/environments/environment.ts`.
- Employee data model is defined in `src/app/core/models/employee.model.ts`.
- Mock employee data is available in `Db.json`.

