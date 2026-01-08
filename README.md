# To-Do API - NestJS Backend

NestJS backend API for the To-Do application with MongoDB and Docker support.

## 🚀 Quick Start with Docker

```bash
# Start MongoDB and API
docker-compose up --build

# API available at: http://localhost:3000
# Swagger docs at: http://localhost:3000/api
```

## 📦 Local Development

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env with your MongoDB URI

# Run in development mode
npm run start:dev

# Run in production mode
npm run build
npm run start:prod
```

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests with coverage
npm run test:cov

# Run e2e tests
npm run test:e2e
```

## 🐳 Docker Commands

```bash
# Build image
docker build -t todo-api .

# Run with Docker Compose
docker-compose up

# Run in detached mode
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f api
```

## 📚 API Documentation

Interactive Swagger documentation available at: **http://localhost:3000/api**

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/tasks` | Create a new task |
| GET | `/tasks` | List all tasks (filter: `?completed=true\|false`) |
| GET | `/tasks/:id` | Get specific task |
| PATCH | `/tasks/:id` | Update task completion status |
| DELETE | `/tasks/:id` | Delete task |

### Example Requests

**Create Task:**
```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Buy groceries",
    "description": "Milk, eggs, bread"
  }'
```

**Get All Tasks:**
```bash
curl http://localhost:3000/tasks
```

**Filter Completed Tasks:**
```bash
curl http://localhost:3000/tasks?completed=true
```

**Update Task:**
```bash
curl -X PATCH http://localhost:3000/tasks/ID \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

**Delete Task:**
```bash
curl -X DELETE http://localhost:3000/tasks/ID
```

## 🔧 Environment Variables

Create a `.env` file with:

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/todo_db
CORS_ORIGIN=*
```

For production with MongoDB Atlas:
```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/todo_db
CORS_ORIGIN=https://your-frontend-url.com
```

## 🏗️ Project Structure

```
src/
├── tasks/                      # Tasks module
│   ├── dto/                    # Data Transfer Objects
│   │   ├── create-task.dto.ts
│   │   ├── update-task.dto.ts
│   │   └── filter-task.dto.ts
│   ├── schemas/
│   │   └── task.schema.ts      # Mongoose schema
│   ├── tasks.controller.ts     # REST API endpoints
│   ├── tasks.controller.spec.ts
│   ├── tasks.service.ts        # Business logic
│   ├── tasks.service.spec.ts
│   └── tasks.module.ts
├── common/
│   └── filters/
│       └── http-exception.filter.ts
├── app.module.ts               # Root module
└── main.ts                     # Application entry point
```

## 🧪 Test Coverage

The application includes comprehensive unit tests for:
- ✅ TasksService (CRUD operations, error handling)
- ✅ TasksController (endpoint testing)
- ✅ DTOs validation
- ✅ Exception filters

Run tests with:
```bash
npm run test           # Unit tests
npm run test:cov       # With coverage report
npm run test:e2e       # Integration tests
```

## 📊 Database Schema

### Task Collection

```typescript
{
  _id: ObjectId,
  title: string,           // Required, max 200 chars
  description: string,     // Optional, max 1000 chars
  completed: boolean,      // Default: false
  createdAt: Date,        // Auto-generated
  updatedAt: Date         // Auto-updated
}
```

## 🔐 CORS Configuration

CORS is configured to allow requests from any origin by default.  

For production, update `CORS_ORIGIN` in `.env`:
```env
CORS_ORIGIN=https://your-frontend-domain.com
```

## 📝 Tech Stack

- **Framework**: NestJS 10
- **Database**: MongoDB with Mongoose ODM
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest
- **Containerization**: Docker & Docker Compose

## 🔍 Error Handling

All errors return a consistent JSON format:

```json
{
  "statusCode": 404,
  "timestamp": "2026-01-08T10:00:00.000Z",
  "path": "/tasks/invalid-id",
  "message": "Task with ID invalid-id not found"
}
```

## 🚧 Development Scripts

```bash
npm run start          # Start in normal mode
npm run start:dev      # Start with watch mode
npm run start:debug    # Start in debug mode
npm run build          # Build for production
npm run format         # Format code with Prettier
npm run lint           # Lint code with ESLint
```

## 📄 License

MIT

---

**Developed as a technical demonstration of NestJS best practices**
