ReLoop — Community Buy & Sell Marketplace
ReLoop is a full-stack community marketplace where people can discover, buy, and sell products through a simple and secure online platform. It supports buyers, sellers, and administrators with dedicated dashboards, product listings, seller verification, order management, Stripe payments, reviews, notifications, analytics, and an AI-powered shopping assistant.
Project Repositories
Part	Repository
Frontend (Client)	https://github.com/waliullah9277/reloop-client
Backend (Server)	https://github.com/waliullah9277/reloop-server
Live Application
- Live Website: ADD_DEPLOYED_FRONTEND_URL
- Backend API: ADD_DEPLOYED_BACKEND_URL
- Backend Health Check: ADD_DEPLOYED_BACKEND_URL/api/health
Replace the deployment placeholders with the actual production URLs before submitting the project.

Project Objectives
The goal of ReLoop is to provide a community-based marketplace where users can buy and sell products while maintaining a secure and organized transaction process.
- Buyers can browse products, search and filter listings, manage wishlists, place orders, pay securely, track deliveries, and review completed purchases.
- Sellers can apply for verification, publish listings after approval, manage products and orders, process shipments, and monitor their sales.
- Administrators can manage users, seller applications, listings, categories, orders, payments, reviews, and marketplace analytics.
Main Features
Authentication and Authorization
- Registration and login with Better Auth.
- Buyer and Seller account selection during registration.
- Persistent authentication sessions.
- JWT-based backend authentication.
- Role-based access control for Buyer, Seller, and Admin.
- Protected frontend routes and backend APIs.
- Secure logout and ownership checks for protected resources.
Marketplace
- Dynamic product listings and product detail pages.
- Featured products from the marketplace.
- Category browsing.
- Product search, filtering, sorting, and server-side pagination.
- Product condition and location information.
- Wishlist management.
Buyer Dashboard
- Buyer dashboard overview.
- View orders and order details.
- Track order and payment status.
- Mark eligible orders as delivered.
- Manage wishlist and profile.
- Submit reviews for delivered orders.
- Apply to become a seller.
Seller Dashboard
- Seller dashboard overview.
- Create, view, update, and manage product listings.
- Track listing approval status.
- Manage received orders.
- Update shipment and delivery status.
- View sales and earnings.
- Manage seller profile and purchases.
Seller Verification
- Seller application workflow.
- Business information submission.
- National ID (NID) document upload.
- Private seller document handling.
- Admin approval and rejection.
- Seller application status tracking.
- Pending sellers are restricted from approved-seller operations.
Admin Dashboard
- Platform statistics and dashboard overview.
- User management and account status controls.
- Seller application review and verification.
- Product listing approval, rejection, and moderation.
- Category management.
- Order and payment management.
- Refund handling.
- Review moderation.
- Monthly listing and order trends.
- Revenue and popular category analytics using MongoDB aggregation.
Payments
- Stripe Checkout integration.
- Server-side payment verification.
- Stripe webhook signature verification.
- Unique transaction records.
- Payment status tracking.
- Refund handling.
- Duplicate payment protection.
AI Shopping Assistant
- Google Gemini-powered shopping assistant.
- Marketplace-aware product discovery assistance.
- Live product context from ReLoop listings.
- Limited guest messages before login.
- Authenticated user access.
Additional Features
- User notification system.
- Responsive layout for desktop, tablet, and mobile.
- Toast notifications and form feedback.
- Loading, empty, and error states.
- Custom 404 and unauthorized pages.
- About Us, Contact, and Terms pages.
Technology Stack
Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui and Base UI
- Better Auth
- MongoDB
- Google Gemini (@google/genai)
- Stripe
- Motion
- Lucide React and React Icons
- Sonner
- Next Themes
Backend
- Node.js
- Express 5
- TypeScript
- MongoDB
- JOSE for JWT verification
- Stripe
- Multer
- Sharp
- Helmet
- CORS
- Morgan
- Zod
- dotenv
Architecture
The frontend and backend are maintained in separate GitHub repositories. The Next.js application provides the user interface and Better Auth integration. The Express API handles marketplace operations, database access, authorization, orders, payments, and administrative operations.
ReLoop/
├── reloop-client/                 # Next.js frontend
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (main)/
│   │   │   ├── api/
│   │   │   ├── about/
│   │   │   ├── contact/
│   │   │   ├── dashboard/
│   │   │   │   ├── admin/
│   │   │   │   ├── buyer/
│   │   │   │   └── seller/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── terms/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── services/
│   ├── package.json
│   └── README.md                  # This documentation
│
└── reloop-server/                 # Express backend
    ├── src/
    │   ├── config/
    │   ├── middleware/
    │   ├── modules/
    │   │   ├── admin/
    │   │   ├── auth/
    │   │   ├── buyer/
    │   │   ├── categories/
    │   │   ├── listings/
    │   │   ├── notifications/
    │   │   ├── orders/
    │   │   ├── payments/
    │   │   ├── reviews/
    │   │   ├── seller/
    │   │   ├── sellerApplications/
    │   │   └── wishlist/
    │   ├── app.ts
    │   └── ...
    ├── server.ts
    ├── package.json
    └── .env.example
Getting Started
Prerequisites
Install the following before running the project:
- Node.js and npm
- Git
- MongoDB Atlas account or a MongoDB connection string
- Stripe account and API keys
- Google Gemini API key
- ImgBB API key for image uploads
1. Clone Both Repositories
Open a terminal and clone the frontend:
git clone https://github.com/waliullah9277/reloop-client.git
Clone the backend separately:
git clone https://github.com/waliullah9277/reloop-server.git
2. Install Frontend Dependencies
cd reloop-client
npm install
3. Configure Frontend Environment Variables
Create a .env.local file in the reloop-client root directory:
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000

BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=YOUR_LONG_RANDOM_BETTER_AUTH_SECRET

MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
DATABASE_NAME=reloop

GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=YOUR_GEMINI_MODEL

CHATBOT_GUEST_SECRET=YOUR_LONG_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
CHATBOT_GUEST_FREE_MESSAGES=2
The frontend uses MongoDB for the Better Auth adapter. Use the same authentication secret and database configuration expected by both parts of the application. Keep all secrets private.
4. Install Backend Dependencies
Open a second terminal:
cd reloop-server
npm install
5. Configure Backend Environment Variables
Create a .env file in the reloop-server root directory. The backend repository also includes an .env.example template.
PORT=5000
CLIENT_URL=http://localhost:3000

MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
DATABASE_NAME=reloop

BETTER_AUTH_SECRET=YOUR_LONG_RANDOM_BETTER_AUTH_SECRET
BETTER_AUTH_URL=http://localhost:3000

AUTH_JWKS_URL=http://localhost:3000/api/auth/jwks
AUTH_ISSUER=http://localhost:3000
AUTH_AUDIENCE=http://localhost:3000

IMGBB_API_KEY=YOUR_IMGBB_API_KEY

STRIPE_SECRET_KEY=YOUR_STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=YOUR_STRIPE_WEBHOOK_SECRET

Use the exact production URLs and credentials when deploying. Never commit .env, .env.local, API keys, database credentials, or Stripe secrets.
6. Run the Backend
npm run dev
The backend runs at:
http://localhost:5000
Health check:
http://localhost:5000/api/health
7. Run the Frontend
In the frontend terminal:
cd reloop-client
npm run dev
Open the application:
http://localhost:3000
Run both applications at the same time during local development.
NPM Dependencies
The following package names and versions are taken from the project package.json files in the supplied project snapshot.
Frontend — reloop-client
Dependencies
{
  "@base-ui/react": "^1.10.0",
  "@better-auth/mongo-adapter": "^1.7.31",
  "@google/genai": "^3.12.0",
  "better-auth": "^1.7.31",
  "class-variance-authority": "^0.7.1",
  "cn": "^0.5.2",
  "lucide-react": "^1.95.0",
  "mongodb": "^7.10.1",
  "motion": "^15.0.3",
  "next": "16.5.3",
  "next-themes": "^0.4.6",
  "react": "19.3.1",
  "react-dom": "19.3.1",
  "react-icons": "^5.7.0",
  "shadcn": "^4.24.1",
  "sonner": "^2.0.8",
  "tw-animate-css": "^1.5.0"
}
Development Dependencies
{
  "@tailwindcss/turbopack": "4.3.3",
  "@types/node": "^20",
  "@types/react": "^19",
  "@types/react-dom": "^19",
  "eslint": "^10",
  "eslint-config-next": "16.5.3",
  "tailwindcss": "4.3.3",
  "typescript": "^5"
}
Backend — reloop-server
Dependencies
{
  "cors": "^2.8.6",
  "dotenv": "^18.0.10",
  "express": "^5.3.0",
  "helmet": "^9.0.0",
  "jose": "^6.3.1",
  "mongodb": "^8.0.0",
  "morgan": "^1.12.1",
  "multer": "^2.5.0",
  "sharp": "^0.35.6",
  "stripe": "^23.4.0",
  "zod": "^4.6.7"
}
Development Dependencies
{
  "@types/cors": "^2.8.19",
  "@types/express": "^5.0.6",
  "@types/morgan": "^1.9.10",
  "@types/multer": "^2.3.0",
  "@types/node": "^26.6.12",
  "tsx": "^4.23.16",
  "typescript": "^7.1.2"
}
Install the dependencies using npm install in each repository. The lock files should be used to install the exact resolved package versions.
Available NPM Scripts
Frontend
Command	Description
npm run dev	Start the Next.js development server
npm run build	Build the frontend for production
npm run start	Start the production frontend server
npm run lint	Run ESLint
Backend
Command	Description
npm run dev	Run the backend with tsx watch
npm run build	Compile TypeScript using tsc
npm start	Start the compiled backend server
Backend API Overview
The Express API is organized by marketplace modules. The main mounted route groups include:
Base Route	Purpose
/api/health	Backend health check
/api/me	Authenticated user information
/api/notifications	User notifications
/api/admin/dashboard	Admin dashboard statistics
/api/admin/seller-applications	Admin seller application review
/api/admin/users	Admin user management
/api/admin/listings	Admin listing management
/api/admin/orders	Admin order and payment management
/api/admin/reviews	Admin review moderation
/api/admin/reports	Admin reports and analytics
/api/admin/categories	Admin category management
/api/admin/profile	Admin profile management
/api/buyer/profile	Buyer profile management
/api/seller-applications	Seller application submission and status
/api/seller/profile	Seller profile management
/api/seller/dashboard	Seller dashboard statistics
/api/seller/listings	Seller listing management
/api/seller/orders	Seller order management
/api/categories	Public category data
/api/listings	Public marketplace listings and listing details
/api/orders	Buyer order operations
/api/reviews	Buyer review operations
/api/sellers	Seller review information
/api/wishlist	Buyer wishlist operations
/api/payments	Stripe checkout operations
/api/payments/webhook	Stripe webhook endpoint
Protected endpoints require authentication and the appropriate permissions.
Database Collections
ReLoop uses MongoDB to store marketplace data. Main business collections include:
Collection	Purpose
users	User accounts, roles, and profile information
categories	Product categories
listings	Product listing records
orders	Buyer and seller order records
payments	Payment transaction records
reviews	Product and seller reviews
sellerApplications	Seller verification applications
notifications	User notification records
Better Auth also manages its authentication-related data.
Payment Webhook Configuration
ReLoop uses Stripe Checkout and a backend webhook endpoint:
POST /api/payments/webhook
Configure this endpoint in the Stripe Dashboard for the deployed backend. Add the corresponding webhook signing secret to STRIPE_WEBHOOK_SECRET in the backend environment. The backend verifies webhook signatures before processing payment events.

For local webhook testing, use the Stripe CLI and configure the forwarded webhook signing secret in the local backend environment.
Security Practices
- Keep environment files out of Git.
- Store private API keys only in server-side environment variables.
- Verify JWT tokens on protected backend routes.
- Enforce role-based permissions on the backend.
- Check resource ownership before sensitive operations.
- Validate incoming data on the server.
- Keep seller identity documents private.
- Calculate payment amounts from database records, not from untrusted client values.
- Verify Stripe webhook signatures.
- Prevent duplicate payment processing.
Test Accounts
Create dedicated test accounts for project evaluation and enter their credentials below before submission.
Role	Email	Password
Admin	ADD_ADMIN_TEST_EMAIL	ADD_ADMIN_TEST_PASSWORD
Approved Seller	ADD_SELLER_TEST_EMAIL	ADD_SELLER_TEST_PASSWORD
Buyer	ADD_BUYER_TEST_EMAIL	ADD_BUYER_TEST_PASSWORD
Do not use personal production credentials as public test credentials.
Deployment
The frontend and backend are deployed independently because they are maintained in separate repositories.

Before deployment, configure the production environment variables for:
- Frontend API URL and application URL.
- Better Auth URL and secret.
- MongoDB connection string and database name.
- Backend client origin (CLIENT_URL).
- Backend JWT verification settings.
- ImgBB API key.
- Stripe secret and webhook signing keys.
- Gemini API key and guest chatbot signing secret.
After deployment, update the Live Application links near the top of this README and verify authentication, protected routes, image uploads, payments, webhooks, and dashboard operations using the production URLs.
Contributors
Project: ReLoop — Community Buy & Sell Marketplace

GitHub Repositories:
- Client: https://github.com/waliullah9277/reloop-client
- Server: https://github.com/waliullah9277/reloop-server
License
This project was developed for educational and academic purposes.