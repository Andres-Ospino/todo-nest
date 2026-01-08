# To-Do API - Backend

NestJS backend for the To-Do application with MongoDB Atlas integration.

## 🚀 Quick Deploy to Google Cloud Run

### Prerequisites
- Google Cloud account with billing enabled
- `gcloud` CLI installed and authenticated
- MongoDB Atlas cluster (already configured)

### Deploy

1. **Edit deploy.sh** and set your GCP project ID:
```bash
PROJECT_ID="your-gcp-project-id"
```

2. **Run deployment**:
```bash
./deploy.sh
```

3. **Get your API URL**:
After deployment, Cloud Run will provide a URL like:
```
https://todo-api-xxxxx-uc.a.run.app
```

## 🔧 Environment Variables

The app uses these environment variables:

- `PORT`: Server port (8080 for Cloud Run)
- `NODE_ENV`: Environment (production/development)
- `MONGODB_URI`: MongoDB Atlas connection string

**MongoDB Atlas is already configured** ✅

## 📦 Local Development

```bash
# Install dependencies
npm install

# Create .env file (already exists with Atlas URI)
cp .env.example .env

# Run in development mode
npm run start:dev
```

## 🐳 Docker (Optional)

```bash
# Build image
docker build -t todo-api .

# Run container
docker run -p 8080:8080 \
  -e MONGODB_URI="your-mongodb-uri" \
  todo-api
```

## 📚 API Documentation

Once deployed, access Swagger docs at:
- Local: http://localhost:3000/api
- Cloud Run: https://your-app-url/api

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/tasks` | Create task |
| GET | `/tasks` | List tasks (filter: `?completed=true\|false`) |
| GET | `/tasks/:id` | Get task |
| PATCH | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |

## 🧪 Testing

```bash
npm run test        # Unit tests
npm run test:e2e    # E2E tests
```

## 📝 Tech Stack

- NestJS 10
- MongoDB Atlas
- Mongoose ODM
- Swagger/OpenAPI
- TypeScript
- Docker

## 🔐 Security Notes

⚠️ **IMPORTANT**: The `.env` file contains sensitive credentials and is in `.gitignore`. Never commit it to version control.

For production:
1. Use Google Cloud Secret Manager
2. Or set env variables directly in Cloud Run console
3. Rotate MongoDB credentials regularly

## 📄 License

MIT
