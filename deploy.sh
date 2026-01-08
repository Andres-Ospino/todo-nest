#!/bin/bash

# Deploy to Google Cloud Run
# Make sure you have the gcloud CLI installed and authenticated

# Set your project ID
PROJECT_ID="your-gcp-project-id"
REGION="us-central1"
SERVICE_NAME="todo-api"

# MongoDB Atlas connection string
MONGODB_URI="mongodb+srv://app_user:3ksn97IjQCpCnmvl@cluster0.0oeccad.mongodb.net/todo_db?retryWrites=true&w=majority&appName=Cluster0"

echo "🚀 Deploying to Cloud Run..."

gcloud run deploy $SERVICE_NAME \
  --source . \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars="NODE_ENV=production,PORT=8080,MONGODB_URI=$MONGODB_URI" \
  --project $PROJECT_ID

echo "✅ Deployment complete!"
echo "📝 Don't forget to update the API_URL in your Flutter app"
