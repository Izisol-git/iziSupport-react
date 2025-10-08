# Izi Driver Admin Panel

**Izi Driver Admin Panel** — a web-based application designed for managing drivers, orders, and users within the Izi Driver ecosystem.  
It provides administrators with powerful tools to monitor, control, and manage transportation workflows efficiently.  

Built with **React + TypeScript + Vite**, the project ensures high performance, modular structure, and modern UI practices.  

---

## 🚀 Technologies

- **React** + **TypeScript**  
- **Vite** (bundler with blazing-fast HMR)  
- **Tailwind CSS** (responsive styling)  
- **ESLint** + **TypeScript ESLint** (code quality & type checking)  
- **Axios / Fetch API** (for backend communication)  
- **React Router DOM** (routing)  
- **State Management** (Redux Toolkit or Context API, if implemented)  

---

## 🗂 Features & Modules

### 🔐 Authentication
- Secure admin login  
- Logout & session management  
- Role-based access (if applicable)  

### 📊 Dashboard
- Overview of key metrics (active drivers, orders, users)  
- Real-time updates (via API polling or push notifications)  

### 👥 Users
- Manage and view user list  
- Edit user details  
- Enable/disable accounts  

### 🚖 Drivers
- Manage driver accounts  
- Onboarding and document verification  
- Online/offline status control  

### 📦 Orders
- View and manage orders in real time  
- Approve, reject, or assign new orders  
- Access order history and filter options  

---

## ⚙️ Installation

### Clone the repository
```bash
git clone https://github.com/Izisol-git/izidriver_admin_panel.git
cd izidriver_admin_panel
Install dependencies
bash
Копировать код
npm install
# or
yarn install
Create an .env file in the root folder
env
Копировать код
VITE_API_URL=YOUR_API_URL
🏗 Running the App
Start the development server:

bash
Копировать код
npm run dev
# or
yarn dev
Then open in your browser:
👉 http://localhost:5173

Build for production:

bash
Копировать код
npm run build
# or
yarn build
Preview the production build:

bash
Копировать код
npm run preview
# or
yarn preview
📂 Project Structure
csharp
Копировать код
public/               # Static assets
src/
 ├─ assets/           # Images, icons, fonts
 ├─ components/       # Reusable UI components
 ├─ pages/            # Application pages (Dashboard, Login, Orders, etc.)
 ├─ routes/           # Routing configuration
 ├─ context/          # Context providers (Auth, Theme, etc.)
 ├─ hooks/            # Custom hooks
 ├─ services/         # API services (Axios configs, endpoints)
 ├─ App.tsx           # Root App component
 └─ main.tsx          # Application entry point
index.html            # Base HTML template
tailwind.config.js    # Tailwind CSS configuration
vite.config.ts        # Vite configuration
tsconfig.json         # TypeScript configuration
.eslintrc.js          # ESLint configuration
🔑 Notes
Never commit your .env file — API keys and secrets must remain private.

Restrict API keys and backend endpoints to authorized domains only.

Avoid committing dist/ or build/ folders to the repository.

Run ESLint and TypeScript checks regularly to maintain code quality.# iziSupport-react
# iziSupport-react
# iziSupport-react
# iziSupport-react
# iziSupport-react
# iziSupport-react
