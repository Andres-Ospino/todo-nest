# Deploy to Google Cloud Run

gcloud run deploy todo-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="MONGODB_URI=your-mongodb-uri"
