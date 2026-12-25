# 🧺 WashMate

### Your Laundry Business, Simplified.

**WashMate** is a modern laundry management platform designed to help independent laundry businesses organize their daily operations, manage customer orders, track payments, and coordinate employees — all from one place.

The goal is simple: replace scattered registers, manual calculations, and disconnected workflows with one organized digital workspace.

---

## ✨ Overview

Running a laundry business involves more than washing and delivering clothes. Owners need to keep track of incoming orders, customer details, services, pricing, payments, delivery deadlines, and employees.

Managing all of this manually can quickly become inefficient.

**WashMate aims to simplify these operations through a centralized management platform** that gives laundry owners better visibility and control over their business while making everyday tasks easier for employees.

Whether it's managing a new order, checking pending pickups, generating a bill, or reviewing business performance, WashMate is being built to bring everything together.

## 🎯 The Problem We're Solving

Many small and independent laundry businesses still rely on handwritten registers, spreadsheets, phone calls, and manual billing.

This often leads to:

- Lost or misplaced customer orders.
- Difficulty tracking order progress.
- Manual billing and calculation errors.
- Poor visibility into pending payments.
- Inefficient employee coordination.
- Limited insight into daily revenue and business performance.

WashMate aims to address these challenges with a simple, practical, and easy-to-use digital solution.

---

## 🚀 Planned Features

The following capabilities define the product roadmap. They are being developed progressively.

### 📦 Order Management

- Create and manage customer orders.
- Assign unique order IDs.
- Track orders through their lifecycle.
- Manage expected delivery and pickup dates.
- View pending, processing, ready-for-pickup, and completed orders.
- Access individual order details and history.

### 🧾 Smart Billing

- Automatically calculate order totals.
- Support multiple laundry services within an order.
- Manage discounts and additional charges.
- Track advance payments and outstanding balances.
- Generate professional bills and invoices.
- Keep payment information associated with each order.

### 👥 Customer Management

- Maintain customer profiles and contact details.
- View customer order history.
- Track previous transactions.
- Quickly access customer information when creating orders.

### 🧑‍💼 Employee Management

- Invite employees to join a laundry business.
- Provide role-based access.
- Allow employees to perform permitted order-management tasks.
- Restrict sensitive owner-only information and settings.

### 💰 Revenue & Business Insights

- Track daily, weekly, and monthly revenue.
- View completed and pending orders.
- Monitor payment collection and outstanding amounts.
- Display business statistics through charts and dashboards.

### 🧺 Services & Pricing

- Add and manage laundry services.
- Configure service-specific pricing.
- Update service availability and prices.
- Keep order calculations connected to configured services.

### 🔔 Notifications & Order Tracking

- Highlight important order updates.
- Show pending pickups and approaching delivery dates.
- Keep owners and employees informed about relevant activity.

---

## 👤 User Roles

WashMate is being designed around two primary roles.

| Role                 | Responsibilities                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| **Owner / Admin**    | Manage business operations, orders, customers, employees, services, pricing, and business reports. |
| **Employee / Staff** | Access permitted orders, update order statuses, and perform assigned operational tasks.            |

The platform is intended to support multiple laundry businesses independently. Each business should have access only to its own customers, orders, employees, and financial information.

---

## 🏗️ Product Architecture

WashMate is envisioned as a multi-tenant SaaS application.

A single platform will serve multiple laundry businesses, while keeping their data and access securely separated.

**High-level architecture:**

```text
                    WASHMATE
                        |
              ┌─────────┴─────────┐
              |                   |
         Owner Portal         Staff Portal
              |                   |
              └─────────┬─────────┘
                        |
                 Backend API
                        |
              Authentication &
               Authorization
                        |
                Tenant Isolation
                        |
                   Database
```

### Multi-Tenant Design

Each registered business will operate as an independent tenant.

Key architectural principles:

- Every business-owned record must be associated with its tenant.
- Backend requests must verify tenant membership and permissions.
- Employees must only access information authorized for their role.
- Business financial information and sensitive settings must remain owner-restricted.
- Tenant isolation must be enforced on the backend, not merely through frontend filtering.

---

## 🎨 Design Philosophy

WashMate aims to provide a professional and approachable interface that makes daily business operations feel effortless.

The design direction focuses on:

- Clean, modern SaaS interfaces.
- Strong typography and clear information hierarchy.
- Consistent spacing and reusable UI components.
- Responsive desktop and mobile experiences.
- Accessible colors and readable contrast.
- Subtle animations and meaningful interactions.

The visual identity uses a charcoal, lime, lavender, and neutral color palette to create a distinctive interface.

---

## 🛠️ Technology Stack

The project is being developed with a modern JavaScript ecosystem.

### Frontend

| Technology   | Purpose                              |
| ------------ | ------------------------------------ |
| React        | Component-based user interface       |
| TypeScript   | Type safety and maintainable code    |
| Vite         | Development server and build tooling |
| Tailwind CSS | Utility-first styling                |
| Lucide React | Interface icons                      |

### Planned Backend

| Technology | Purpose                          |
| ---------- | -------------------------------- |
| Node.js    | JavaScript runtime               |
| Express.js | Backend API                      |
| MongoDB    | Database                         |
| Mongoose   | Database modeling and validation |

### Development & Deployment

| Tool         | Purpose                           |
| ------------ | --------------------------------- |
| Git & GitHub | Version control and collaboration |
| VS Code      | Local development                 |
| Lovable      | AI-assisted UI development        |
| Vercel       | Planned frontend deployment       |
| Render       | Planned backend deployment        |

*The backend and deployment technologies represent the intended architecture and may change as development progresses.*

---

## 💻 Getting Started

You can run the frontend locally by following these steps.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/) (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/WashMate.git
```

### 2. Navigate to the Project

```bash
cd WashMate
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### 5. Create a Production Build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## 🗺️ Development Roadmap

WashMate is actively being developed. The roadmap below represents the intended progression.

- [x] Initial project setup
- [x] Public landing page UI
- [ ] Finalize shared design system
- [ ] Responsive owner dashboard
- [ ] Responsive employee dashboard
- [ ] Authentication and account management
- [ ] Multi-tenant business registration
- [ ] Role-based authorization
- [ ] Order creation and management
- [ ] Billing and invoice generation
- [ ] Customer management
- [ ] Services and pricing management
- [ ] Employee invitations and permissions
- [ ] Revenue analytics and reporting
- [ ] Notifications
- [ ] Testing and production deployment

---

## 🔐 Security Considerations

As WashMate evolves into a production application, security will be a core requirement.

Planned safeguards include:

- Secure authentication and session management.
- Server-side role and permission checks.
- Tenant-level data isolation.
- Validation of user input on the backend.
- Secure handling of activation codes and employee invitations.
- Protection of sensitive business and payment information.

---

## 💡 Vision

WashMate is not intended to be just another order-tracking dashboard.

The long-term vision is to build a practical digital operating system for independent laundry businesses — helping owners spend less time managing paperwork and more time growing their business.

From receiving the first order to completing the final pickup, WashMate aims to make every step organized, transparent, and easier to manage.

---

## 🤝 Contributing

WashMate is currently under active development.

Suggestions, ideas, and feedback are welcome. Contributions can help improve the platform's usability, functionality, performance, and overall experience.

For major changes, consider opening an issue first to discuss the proposed improvement.

---

## 📄 License

A license has not yet been selected. All rights reserved unless a license is added to this repository.

---

\<p align="center">   \*\*WashMate\*\*   \<br/>   Your Laundry Business, Simplified. 🧺 \</p>
