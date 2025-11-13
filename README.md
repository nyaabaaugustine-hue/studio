# RentEase - Rental Management Platform

RentEase is a modern, comprehensive rental management platform built with Next.js, TypeScript, and Tailwind CSS. It's designed to help landlords and property managers streamline their operations, from tenant management to payment tracking and maintenance requests.

## Key Features

*   **Dashboard:** An at-a-glance overview of your properties, tenants, and finances.
*   **Property Management:** Easily add, edit, and view your rental properties.
*   **Tenant Management:** Keep a detailed roster of all your tenants, including their contact information and lease details.
*   **Payment Tracking:** Log and monitor rent payments with statuses like "paid," "due," and "overdue."
*   **Maintenance Requests:** Track maintenance issues reported by tenants from submission to resolution.
*   **Complaint System:** Manage and resolve tenant complaints in an organized manner.
*   **Direct Messaging:** A built-in messaging system for easy communication with tenants.
*   **AI-Powered Rent Reminders:** Generate personalized rent reminders for tenants using generative AI.
*   **Admin Panel:** A dedicated section for user management and system-wide settings.

## User Roles

The platform is designed with two primary user roles:

1.  **Admin (Landlord):** This is the main user of the platform. The Admin has full control over the entire system and can access all features. Their responsibilities include:
    *   Managing properties, tenants, payments, maintenance requests, and complaints.
    *   Accessing a dedicated **Admin** panel to manage users and configure system-wide settings.
    *   Communicating directly with tenants through the messaging system.
    *   Using AI-powered tools to generate rent reminders.
    *   Overseeing all financial data and tenant activities from the dashboard.

2.  **Tenant:** This role represents the individuals renting the properties. In the current setup, Tenants are managed by the Admin. While the application is built from the landlord's perspective, the Tenant role is designed to have a more limited scope. Their primary interactions would be:
    *   Viewing their own lease and property details.
    *   Tracking their payment history.
    *   Submitting maintenance requests and complaints.
    *   Communicating with the landlord.

## Tech Stack

*   **Framework:** [Next.js](https://nextjs.org/) (with App Router)
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components:** [ShadCN UI](https://ui.shadcn.com/)
*   **Generative AI:** [Google Genkit](https://firebase.google.com/docs/genkit)
