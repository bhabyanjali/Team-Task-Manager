# TaskFlow Frontend

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `VITE_API_URL` in `.env` to point to your backend:
```
VITE_API_URL=http://localhost:5000/api
```
For production, set it to your Railway backend URL.

4. Run development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Tech Stack

- **React 18** with React Router v6
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Axios** for API calls
- **react-hot-toast** for notifications
- **date-fns** for date formatting
- **Swiper** for carousels (available for use)
- **lucide-react** for icons

## Features

- Authentication (Signup/Login with JWT)
- Role-based access (Admin/Member)
- Project management with progress tracking
- Kanban board & list view for tasks
- Task filtering by status, priority, project, assignee
- Comments on tasks
- Team member management
- Dashboard with analytics
- Profile management
- Responsive design (mobile + desktop)

## Railway Deployment

1. Push to GitHub
2. Connect repo to Railway
3. Set environment variables:
   - `VITE_API_URL` = your backend Railway URL + `/api`
4. Deploy!
