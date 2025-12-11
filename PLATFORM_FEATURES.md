# MyCtgHub - Service Marketplace Platform Documentation

## 1. Project Overview
**MyCtgHub** is a comprehensive online service marketplace designed specifically for the Chittagong region in Bangladesh. It connects local service providers (electricians, plumbers, AC technicians, etc.) with customers seeking reliable home services. The platform emphasizes trust, location-based matching, and ease of use.

## 2. Technical Stack
The application is built using modern web technologies to ensure performance, scalability, and a smooth user experience.

*   **Framework**: [Next.js 14](https://nextjs.org/) (React 18) - utilizing the App Router.
*   **Language**: TypeScript.
*   **Styling**: Tailwind CSS for responsive and modern UI design.
*   **Database**: MySQL (accessed via `mysql2` and custom SQL helpers).
*   **Authentication**: NextAuth.js for secure user management and role-based access.
*   **Real-time Communication**: Socket.IO for instant chat between users and providers.
*   **State Management**: React Query (TanStack Query) & Zustand.
*   **Form Handling**: React Hook Form with Zod validation.

## 3. User Roles

The platform supports distinct user roles with specific capabilities:

### 3.1 Customer (User)
*   **Search & Discovery**: Browse services by category or search by keywords.
*   **Provider Selection**: View detailed provider profiles, ratings, and reviews.
*   **Booking**: Book specific services for a set number of hours.
*   **Management**: View booking history and status.
*   **Communication**: Chat with providers regarding bookings.
*   **Reviews**: Rate and review providers after service completion.

### 3.2 Service Provider
*   **Profile Management**: Create a professional profile with a bio, profile picture, and cover photo.
*   **Service Listing**: List multiple services offered (e.g., "AC Repair", "Cleaning") with specific hourly rates and minimum hour requirements.
*   **Location Settings**: Define their operating area within Chittagong.
*   **Booking Management**: Accept or decline booking requests.
*   **Verification**: Submit details for "Verified" badge status (Admin approval based).

### 3.3 Admin
*   **User Management**: Oversee all users and providers on the platform.
*   **Verification**: Verify provider accounts to grant the "Verified" badge.
*   **System Oversight**: Monitor bookings and platform activity.

## 4. Key Features & Modules

### 4.1 Search & Discovery System
*   **Location-Based**: Optimized for Chittagong, allowing users to find providers in their vicinity.
*   **Service Categorization**: Services are organized into clear categories (e.g., Plumbing, Electrical, Gas Supply).
*   **Visual Icons**: Custom icons and animations for service categories.

### 4.2 Booking System
*   **Workflow**:
    1.  User selects a service on a Provider's profile.
    2.  User specifies the number of hours (subject to provider's minimum).
    3.  System calculates the total estimated cost.
    4.  Booking request is sent to the provider.
*   **Mobile Optimized**: Features a dedicated mobile "Add to Cart" style selection drawer for easier booking on phones.

### 4.3 Provider Profiles
A rich public profile page for every provider featuring:
*   **Trust Indicators**: Verified Badge, "Jobs Done" count, and "Affordable Price" tags.
*   **Visual Portfolio**: Cover image and profile picture.
*   **Service Catalog**: Tabbed view showing all offered services with pricing.
*   **Reviews & Ratings**: Aggregate star rating and individual user reviews using `RatingStars` component.
*   **FAQ Section**: Pre-set frequently asked questions for customers.

### 4.4 Dashboard (Provider)
A secure area for providers to manage their business:
*   **Service Editor**: specialized form to add/remove services, set prices, and write descriptions.
*   **Profile Editor**: Tools to update bio, address, and upload high-resolution images.
*   **Location Selector**: Interactive selection of operating areas.

### 4.5 Real-time Chat
*   Integrated chat system powered by Socket.IO allows seamless communication between customers and providers to discuss job details before or after booking.

### 4.6 Review System
*   Customers can leave text reviews and star ratings (1-5).
*   Reviews are displayed publicly on provider profiles to build trust.
*   Auto-scrolling review showcase on the homepage.

## 5. Application Structure

### Core Directories
*   `app/`: Main application routes (Next.js App Router).
    *   `api/`: Backend API endpoints for authentication, bookings, services, etc.
    *   `auth/`: Authentication pages (Login/Register).
    *   `dashboard/`: Protected dashboards for Users and Providers.
    *   `provider/[id]/`: Public provider profile page.
    *   `booking/`: Booking flow pages.
*   `components/`: Reusable UI components.
    *   `booking/`: Booking forms and logic.
    *   `shared/`: Common elements like Navbar, Footer, SearchBar.
    *   `ui/`: Atomic UI components (Buttons, Inputs, Spinners).
*   `lib/`: Utility functions and database connections.
*   `scripts/`: Database maintenance and setup scripts.

## 6. Security & Performance
*   **Middleware Protection**: Routes are protected via `middleware.ts` to ensure only authenticated users access the dashboard.
*   **Role Validation**: Server-side checks ensure minimal privilege access (e.g., only Providers can access provider settings).
*   **Image Optimization**: Uses `next/image` for optimized loading of profile and cover photos.
*   **Input Validation**: Zod schemas prevent invalid data submission for bookings and profile updates.

## 7. Future Scalability
The platform is designed with modularity in mind, allowing for easy addition of:
*   Payment Gateway Integration (Online payments).
*   Advanced Admin Analytics.
*   Service status tracking (En route, Started, Completed).
