# Aurelia Events

Luxury event planning platform for weddings, celebrations, and corporate gatherings, built with HTML, Sass/CSS, JavaScript (ES Modules), and Firebase.

## Features
- **Public Home (`index.html`)**: Live Firestore sync for `packages` and `gallery` (`onSnapshot`), keeping member reviews private.
- **Client Dashboard (`dashboard.html`)**: Booking requests, live booking status & countdowns, edit/delete pending bookings, profile updates, inspiration feed, and members-only reviews.
- **Admin Console (`admin.html`)**: Real-time CRUD for bookings, users, packages, gallery items, posts, and reviews, plus CSV export for bookings.
- **Authentication (`js/auth.js`)**: Role-based routing (`admin` vs `user`), friendly auth errors, and duplicate-submit protection.

## Tech Stack
- Frontend: HTML5, CSS / Sass (`scss/`, `css/main.css`), Vanilla JS (ES Modules)
- Backend / BaaS: Firebase Authentication, Cloud Firestore, Firebase Storage

## Project Structure
```text
Aurelia Events/
├── css/
│   ├── main.css
│   └── main.css.map
├── js/
│   ├── auth.js              # Registration, login, route protection, logout
│   ├── firebase-config.js   # Firebase initialization (auth, db, storage)
│   └── main.js              # Shared UI helpers
├── scss/
│   ├── base/
│   ├── components/
│   ├── layout/
│   └── main.scss
├── admin.html               # Admin management console
├── dashboard.html           # Client portal
├── index.html               # Public landing page
├── login.html               # Login page
└── register.html            # Registration page
