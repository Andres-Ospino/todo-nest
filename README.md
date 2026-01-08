# To-Do API - Backend

NestJS backend for the To-Do application with MongoDB integration.

## 🚀 Tech Stack

- **NestJS** v10 - Progressive Node.js framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **Swagger/OpenAPI** - API documentation
- **class-validator** - DTO validation
- **class-transformer** - Data transformation

## 📋 Features

- ✅ RESTful API with CRUD operations
- ✅ MongoDB integration with Mongoose
- ✅ DTO validation with decorators
- ✅ Global exception handling
- ✅ Swagger/OpenAPI documentation
- ✅ CORS enabled for Flutter app
- ✅ Environment configuration
- ✅ Docker support

## 🏗️ Project Structure

```
src/
├── tasks/
│   ├── dto/
│   │   ├── create-task.dto.ts       # Create task validation
│   │   ├── update-task.dto.ts       # Update task validation
│   │   └── filter-task.dto.ts       # Query filter validation
│   ├── schemas/
│   │   └── task.schema.ts           # Mongoose schema
│   ├── tasks.controller.ts          # HTTP endpoints
│   ├── tasks.service.ts             # Business logic
│   └── tasks.module.ts              # Tasks module
├── common/
│   └── filters/
│       └── http-exception.filter.ts # Global error handler
├── app.module.ts                    # Root module
└── main.ts                          # Application entry
```

## 📦 Installation

```bash
# Install dependencies
npm install
```

## 🔧 Configuration

Create a `.env` file in the project root:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/todo_db
```

## 🚀 Running the Application

### Development Mode

```bash
# Start MongoDB (ensure MongoDB is running)
# Option 1: Local MongoDB
mongod

# Option 2: Docker
docker run -d -p 27017:27017 --name mongodb mongo:6

# Start the development server
npm run start:dev
```

The API will be available at `http://localhost:3000`

### Production Mode

```bash
# Build the application
npm run build

# Start the production server
npm run start:prod
```

### Docker Mode

```bash
# From the project root
docker-compose up --build
```

## 📚 API Documentation

Once the server is running, access the interactive Swagger documentation at:

**http://localhost:3000/api**

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/tasks` | Create a new task |
| GET | `/tasks` | Get all tasks (supports `?completed=true\|false`) |
| GET | `/tasks/:id` | Get a specific task |
| PATCH | `/tasks/:id` | Update task completion status |
| DELETE | `/tasks/:id` | Delete a task |

### Request Examples

#### Create a Task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Buy milk, eggs, and bread"
  }'
```

#### Get All Tasks

```bash
curl http://localhost:3000/tasks
```

#### Filter by Completion Status

```bash
# Get completed tasks
curl http://localhost:3000/tasks?completed=true

# Get pending tasks
curl http://localhost:3000/tasks?completed=false
```

#### Update Task

```bash
curl -X PATCH http://localhost:3000/tasks/<task-id> \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

#### Delete Task

```bash
curl -X DELETE http://localhost:3000/tasks/<task-id>
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📊 Database Schema

### Task Schema

```typescript
{
  title: string          // Max 200 characters, required
  description?: string   // Max 1000 characters, optional
  completed: boolean     // Default: false
  createdAt: Date        // Auto-generated
  updatedAt: Date        // Auto-generated
}
```

## 🔒 Validation Rules

- **Title**: Required, string, max 200 characters
- **Description**: Optional, string, max 1000 characters
- **Completed**: Optional, boolean

## 🐛 Error Handling

The API uses a global exception filter that provides consistent error responses:

```json
{
  "statusCode": 404,
  "timestamp": "2026-01-08T14:00:00.000Z",
  "path": "/tasks/invalid-id",
  "message": "Task with ID \"invalid-id\" not found"
}
```

## 🌐 CORS Configuration

CORS is enabled for all origins to allow the Flutter app to communicate with the API. In production, configure specific origins in `main.ts`.

## 📝 Development Scripts

```bash
# Development
npm run start:dev      # Run in watch mode
npm run start:debug    # Run in debug mode

# Build
npm run build          # Compile TypeScript

# Linting
npm run lint           # Run ESLint
npm run format         # Format code with Prettier

# Testing
npm run test           # Run unit tests
npm run test:watch     # Run tests in watch mode
npm run test:cov       # Generate coverage report
npm run test:e2e       # Run E2E tests
```

## 🐳 Docker

### Build Image

```bash
docker build -t todo-api .
```

### Run Container

```bash
docker run -p 3000:3000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/todo_db \
  todo-api
```

## 🔍 Health Check

The API includes a health check endpoint for Docker:

```bash
curl http://localhost:3000/health
```

## 🚧 Future Enhancements

- [ ] Add pagination for task listing
- [ ] Implement task search functionality
- [ ] Add task categories/tags
- [ ] User authentication and authorization
- [ ] Task priority levels
- [ ] Due dates and reminders

## 📄 License

MIT License

## 👨‍💻 Author

Developed as a technical test demonstrating semi-senior level backend development practices.
