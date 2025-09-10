# Task Management Board

A full-stack real-time task management board similar to Trello, built with React, Node.js, Express, MongoDB, and Socket.io.

> **⚠️ Important Note**: This repository includes `node_modules` folders for convenience, which is not a standard practice. Normally, `node_modules` should be excluded from version control and generated via `npm install`. However, I've included them here to make the project as easy as possible to set up and run immediately without any dependency installation issues for you only to test.

## Features

- **Real-time Collaboration**: Live updates across all connected clients using WebSocket communication
- **Drag & Drop**: Move tasks between Todo, In Progress, and Done columns
- **Task Management**: Create, read, update, and delete tasks
- **User Assignment**: Assign tasks to different users
- **Activity Logging**: Track all task changes with timestamps and user information
- **Responsive Design**: Clean, modern UI with Tailwind CSS

## Tech Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for development and building
- **Tailwind CSS** for styling
- **@hello-pangea/dnd** for drag and drop functionality
- **Socket.io-client** for real-time communication
- **Axios** for API calls

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with Mongoose for data persistence
- **Socket.io** for WebSocket communication
- **CORS** for cross-origin requests

### Database
- **MongoDB** for storing tasks and activity logs

## Project Structure

```
task-management-system/
├── client/                 # React frontend
│   ├── src/
│   │   ├── App.tsx        # Main React component
│   │   ├── main.tsx       # React entry point
│   │   └── index.css      # Global styles with Tailwind
│   ├── package.json
│   └── tailwind.config.ts
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── index.ts       # Server entry point
│   │   ├── models/        # MongoDB models
│   │   │   ├── Task.ts
│   │   │   └── Activity.ts
│   │   └── routes/        # API routes
│   │       ├── tasks.ts
│   │       ├── users.ts
│   │       └── activity.ts
│   └── package.json
├── docker-compose.yml     # MongoDB container setup
├── package.json           # Root package.json with workspace scripts
└── README.md
```

## Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **npm** (v8 or higher)
- **Docker** and **Docker Compose** (for MongoDB)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd task-management-system
```

### 2. Install Dependencies

Install root dependencies and workspace dependencies:

```bash
npm install
```

This will install dependencies for both client and server workspaces.

### 3. Start MongoDB

Start MongoDB using Docker Compose:

```bash
docker compose up -d
```

This will start MongoDB on `localhost:27017`.

### 4. Start the Development Servers

You can start both client and server simultaneously:

```bash
npm run dev
```

Or start them individually:

**Terminal 1 - Backend Server:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend Client:**
```bash
cd client
npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5050
- **MongoDB**: localhost:27017

## Usage

### Creating Tasks
1. Click the "➕ New Task" button
2. Enter a task title when prompted
3. The task will be created and assigned to the currently selected user

### Managing Tasks
- **Edit**: Click the ✏️ icon to edit task title
- **Delete**: Click the 🗑️ icon to delete a task
- **Assign**: Use the dropdown to assign tasks to different users
- **Move**: Drag and drop tasks between columns (Todo, In Progress, Done)

### Real-time Updates
- All changes are synchronized in real-time across all open browser tabs
- Activity log shows all actions with timestamps
- User assignments and task movements are instantly reflected

### Activity Log
- View all task activities in the left sidebar
- Activities include: task creation, updates, moves, deletions, and assignments
- Each activity shows the specific task name and user who performed the action

## API Endpoints

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Users
- `GET /api/users` - Get all users

### Activity
- `GET /api/activity` - Get activity log

## Environment Variables

### Server (.env)
```env
PORT=5050
MONGO_URI=mongodb://127.0.0.1:27017/taskboard
CLIENT_ORIGIN=http://localhost:5173
```

### Client (.env.local)
```env
VITE_API_BASE=http://localhost:5050
```

## Development

### Available Scripts

**Root level:**
- `npm run dev` - Start both client and server
- `npm run build` - Build both client and server
- `npm run start` - Start production server

**Client:**
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

**Server:**
- `npm run dev` - Start with nodemon and tsx
- `npm run build` - Compile TypeScript
- `npm run start` - Start production server

### Database Schema

**Task Model:**
```typescript
{
  title: string;
  description: string;
  assignedTo: string;
  status: 'todo' | 'in_progress' | 'done';
  createdAt: Date;
  updatedAt: Date;
}
```

**Activity Model:**
```typescript
{
  action: string;
  user: string;
  taskId: string;
  meta: object;
  createdAt: Date;
}
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure Docker is running
   - Check if MongoDB container is up: `docker ps`
   - Restart with: `docker compose down && docker compose up -d`

2. **Port Already in Use**
   - Change ports in environment variables
   - Kill processes using the ports: `lsof -ti:5050 | xargs kill`

3. **Socket.io Connection Failed**
   - Check if server is running on correct port
   - Verify CORS settings in server configuration

4. **Tailwind Styles Not Loading**
   - Ensure PostCSS is configured correctly
   - Check if `@tailwindcss/postcss` is installed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For support or questions, please open an issue in the repository.
