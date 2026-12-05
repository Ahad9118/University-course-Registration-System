# Deployment Guide
## University Course Registration System

This guide covers deploying the application to production environments.

---

## Table of Contents

1. [Deployment Overview](#deployment-overview)
2. [Production Prerequisites](#production-prerequisites)
3. [MongoDB Atlas Setup](#mongodb-atlas-setup)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Security Considerations](#security-considerations)
7. [Monitoring & Maintenance](#monitoring--maintenance)

---

## 1. Deployment Overview

### Architecture

```
Users → Frontend (Vercel/Netlify) → Backend API (Heroku/Railway) → MongoDB Atlas
```

### Recommended Stack

**Frontend**: Vercel or Netlify  
**Backend**: Heroku, Railway, or DigitalOcean  
**Database**: MongoDB Atlas (Free Tier M0 available)

---

## 2. Production Prerequisites

### Required Accounts

1. **MongoDB Atlas** (free): https://www.mongodb.com/cloud/atlas
2. **Heroku** (free tier available): https://www.heroku.com/
3. **Vercel** (free for hobby): https://vercel.com/

### Required Tools

```powershell
# Install Heroku CLI
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Install Vercel CLI
npm install -g vercel

# Verify installations
heroku --version
vercel --version
```

---

## 3. MongoDB Atlas Setup

### Step 1: Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Click "Build a Database"
4. Select "M0 Free" tier
5. Choose cloud provider and region (closest to your users)
6. Click "Create Cluster"

### Step 2: Create Database User

1. Go to "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: `university_admin`
5. Password: Generate secure password
6. Set privileges to "Read and write to any database"
7. Click "Add User"

### Step 3: Configure Network Access

1. Go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0)
4. Or add specific IPs for better security
5. Click "Confirm"

### Step 4: Get Connection String

1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Select "Node.js" driver
4. Copy connection string:
```
mongodb+srv://university_admin:<password>@cluster0.xxxxx.mongodb.net/university_registration?retryWrites=true&w=majority
```
5. Replace `<password>` with actual password
6. Save this for later

### Step 5: Load Sample Data

```powershell
# Set MongoDB Atlas connection string temporarily
$env:MONGODB_URI = "mongodb+srv://university_admin:<password>@cluster0.xxxxx.mongodb.net/university_registration"

# Initialize and seed database
cd e:\projectadbms\backend
npm run init-db
npm run seed
```

---

## 4. Backend Deployment

### Option A: Deploy to Heroku

#### Step 1: Prepare Backend

```powershell
cd e:\projectadbms\backend

# Create .gitignore if not exists
@"
node_modules/
.env
*.log
.DS_Store
"@ | Out-File -FilePath .gitignore

# Initialize git (if not already)
git init
git add .
git commit -m "Prepare for deployment"
```

#### Step 2: Create Heroku App

```powershell
# Login to Heroku
heroku login

# Create new app
heroku create university-registration-api

# Set environment variables
heroku config:set MONGODB_URI="mongodb+srv://university_admin:<password>@cluster0.xxxxx.mongodb.net/university_registration"
heroku config:set NODE_ENV=production
heroku config:set PORT=5000
```

#### Step 3: Create Procfile

```powershell
# Create Procfile
"web: node server.js" | Out-File -FilePath Procfile
```

#### Step 4: Deploy

```powershell
# Deploy to Heroku
git add .
git commit -m "Add Procfile"
git push heroku master

# Or if using main branch:
git push heroku main

# Check logs
heroku logs --tail
```

#### Step 5: Verify Deployment

```powershell
# Get app URL
heroku info

# Test API (replace with your URL)
Invoke-RestMethod -Uri "https://university-registration-api.herokuapp.com/" -Method Get
```

### Option B: Deploy to Railway

#### Step 1: Setup Railway

1. Go to https://railway.app/
2. Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Connect your GitHub account
6. Select your repository

#### Step 2: Configure Environment

1. Go to project settings
2. Click "Variables"
3. Add environment variables:
   - `MONGODB_URI`: Your Atlas connection string
   - `NODE_ENV`: production
   - `PORT`: 5000

#### Step 3: Deploy

- Railway automatically deploys on git push
- Monitor deployment in Railway dashboard

---

## 5. Frontend Deployment

### Prepare Frontend for Production

#### Step 1: Update API URL

```javascript
// frontend/src/services/api.js

const API_BASE_URL = process.env.REACT_APP_API_URL || 
  process.env.NODE_ENV === 'production' 
    ? 'https://university-registration-api.herokuapp.com/api'
    : 'http://localhost:5000/api';
```

#### Step 2: Create Environment File

```powershell
cd e:\projectadbms\frontend

# Create .env.production
@"
REACT_APP_API_URL=https://university-registration-api.herokuapp.com/api
"@ | Out-File -FilePath .env.production
```

### Option A: Deploy to Vercel

#### Step 1: Install Vercel CLI

```powershell
npm install -g vercel
```

#### Step 2: Deploy

```powershell
cd e:\projectadbms\frontend

# Login to Vercel
vercel login

# Deploy
vercel

# Answer prompts:
# Set up and deploy? Y
# Which scope? Your account
# Link to existing project? N
# Project name? university-registration-frontend
# Directory? ./
# Override settings? N
```

#### Step 3: Set Environment Variables

```powershell
# Set production environment variable
vercel env add REACT_APP_API_URL production

# Enter value:
# https://university-registration-api.herokuapp.com/api
```

#### Step 4: Deploy to Production

```powershell
vercel --prod
```

### Option B: Deploy to Netlify

#### Step 1: Build Production

```powershell
cd e:\projectadbms\frontend

# Build for production
npm run build
```

#### Step 2: Deploy via Netlify CLI

```powershell
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Initialize
netlify init

# Deploy
netlify deploy --prod --dir=build
```

#### Step 3: Configure Environment

1. Go to Netlify dashboard
2. Select your site
3. Go to "Site settings" → "Build & deploy" → "Environment"
4. Add: `REACT_APP_API_URL` = Your backend URL

### Option C: Deploy to GitHub Pages

#### Step 1: Update package.json

```json
{
  "homepage": "https://yourusername.github.io/university-registration",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  }
}
```

#### Step 2: Install gh-pages

```powershell
npm install --save-dev gh-pages
```

#### Step 3: Deploy

```powershell
npm run deploy
```

---

## 6. Security Considerations

### Backend Security

#### 1. Environment Variables

```javascript
// Never commit .env file
// Use environment-specific configuration

require('dotenv').config();

const config = {
  mongoURI: process.env.MONGODB_URI,
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET, // Add for authentication
  corsOrigin: process.env.CORS_ORIGIN || '*'
};
```

#### 2. CORS Configuration

```javascript
// server.js

const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://your-frontend-domain.vercel.app'
    : 'http://localhost:3000',
  credentials: true
};

app.use(cors(corsOptions));
```

#### 3. Rate Limiting

```javascript
// Install: npm install express-rate-limit

const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

#### 4. Helmet for Security Headers

```javascript
// Install: npm install helmet

const helmet = require('helmet');
app.use(helmet());
```

#### 5. Input Validation

```javascript
// Install: npm install express-validator

const { body, validationResult } = require('express-validator');

app.post('/api/students',
  body('email').isEmail(),
  body('student_id').matches(/^STU\d{5}$/),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // Process request
  }
);
```

### Database Security

#### 1. Use Environment Variables

```javascript
// Never hardcode connection strings
const mongoURI = process.env.MONGODB_URI;
```

#### 2. Limit Database User Privileges

- Create specific users for specific operations
- Use read-only users for analytics

#### 3. Enable MongoDB Authentication

```javascript
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  authSource: 'admin',
  ssl: true
});
```

#### 4. Regular Backups

- Enable automated backups in MongoDB Atlas
- Schedule: Daily with 7-day retention

### Frontend Security

#### 1. Environment Variables

```javascript
// Use REACT_APP_ prefix
const apiUrl = process.env.REACT_APP_API_URL;
```

#### 2. Content Security Policy

```html
<!-- public/index.html -->
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               connect-src 'self' https://your-api-domain.herokuapp.com;">
```

#### 3. HTTPS Only

- Ensure all production deployments use HTTPS
- Vercel and Netlify provide automatic HTTPS

---

## 7. Monitoring & Maintenance

### Application Monitoring

#### Heroku Logs

```powershell
# View real-time logs
heroku logs --tail

# View recent logs
heroku logs --num=100

# Filter by source
heroku logs --source app
```

#### Error Tracking

Consider implementing:
- **Sentry** for error tracking
- **LogRocket** for session replay
- **Datadog** for APM

#### MongoDB Atlas Monitoring

1. Go to Atlas dashboard
2. Click on your cluster
3. View metrics:
   - Query performance
   - Connection count
   - Storage usage
   - Operation rates

### Performance Optimization

#### Backend Optimization

```javascript
// Enable compression
const compression = require('compression');
app.use(compression());

// Implement caching
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes

app.get('/api/students', async (req, res) => {
  const cacheKey = 'all_students';
  const cachedData = cache.get(cacheKey);
  
  if (cachedData) {
    return res.json(cachedData);
  }
  
  const students = await Student.find();
  cache.set(cacheKey, students);
  res.json(students);
});
```

#### Database Optimization

```javascript
// Add indexes for frequently queried fields
studentSchema.index({ department: 1 });
studentSchema.index({ email: 1 });

// Use lean() for read-only queries
const students = await Student.find().lean();

// Limit returned fields
const students = await Student.find().select('name email department');
```

#### Frontend Optimization

```javascript
// Code splitting
import React, { lazy, Suspense } from 'react';

const Students = lazy(() => import('./components/Students'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Students />
    </Suspense>
  );
}

// Memoization
import { useMemo, useCallback } from 'react';

const memoizedValue = useMemo(() => computeExpensiveValue(a, b), [a, b]);
const memoizedCallback = useCallback(() => { doSomething(a, b); }, [a, b]);
```

### Backup Strategy

#### Database Backups

**MongoDB Atlas**:
- Automatic backups enabled by default
- Point-in-time recovery available
- Download backups manually if needed

**Manual Backup**:
```powershell
# Export entire database
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/university_registration" --out=backup

# Export specific collection
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/university_registration" --collection=students --out=backup

# Restore from backup
mongorestore --uri="mongodb+srv://user:pass@cluster.mongodb.net/university_registration" backup/
```

#### Code Backups

```powershell
# Use Git for version control
git add .
git commit -m "Production release v1.0"
git tag -a v1.0 -m "Version 1.0"
git push origin v1.0

# Backup to multiple remotes
git remote add backup https://github.com/backup/university-registration.git
git push backup master
```

### Update Strategy

#### Rolling Updates

1. Test changes locally
2. Deploy to staging environment
3. Run automated tests
4. Deploy to production during low-traffic hours
5. Monitor for errors
6. Rollback if issues occur

#### Zero-Downtime Deployment

```powershell
# Use blue-green deployment
# Deploy new version alongside old
# Switch traffic after verification
# Keep old version for quick rollback
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] All tests pass locally
- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] Security measures implemented
- [ ] Performance optimized
- [ ] Documentation updated

### Deployment

- [ ] MongoDB Atlas cluster created
- [ ] Database user created with proper permissions
- [ ] Sample data loaded
- [ ] Backend deployed and accessible
- [ ] Environment variables set
- [ ] Frontend built for production
- [ ] Frontend deployed and accessible
- [ ] API endpoints tested
- [ ] CORS configured correctly

### Post-Deployment

- [ ] Verify all functionality works
- [ ] Test aggregation pipelines
- [ ] Check error logging
- [ ] Monitor performance metrics
- [ ] Set up automated backups
- [ ] Document production URLs
- [ ] Notify team of deployment

---

## Production URLs

After deployment, document your URLs:

```
Production Frontend: https://university-registration.vercel.app
Production Backend API: https://university-registration-api.herokuapp.com
MongoDB Atlas Cluster: cluster0.xxxxx.mongodb.net
```

---

## Troubleshooting Production Issues

### Issue: API Returns CORS Error

**Solution**:
```javascript
// Update CORS configuration
const corsOptions = {
  origin: [
    'https://your-frontend-domain.vercel.app',
    'https://your-frontend-domain.netlify.app'
  ],
  credentials: true
};
app.use(cors(corsOptions));
```

### Issue: MongoDB Connection Timeout

**Solution**:
- Check MongoDB Atlas network access whitelist
- Verify connection string is correct
- Ensure database user has proper permissions
- Check if free tier limits are exceeded

### Issue: Heroku App Sleeps

**Solution**:
```powershell
# Upgrade to hobby tier ($7/month) for always-on
# Or use external monitoring service to ping app every 20 minutes
```

---

## Cost Estimate

| Service | Tier | Cost |
|---------|------|------|
| MongoDB Atlas | M0 Free | $0/month |
| Heroku | Free/Hobby | $0-7/month |
| Vercel | Hobby | $0/month |
| **Total** | | **$0-7/month** |

---

**Deployment Complete!** 🚀

Your University Course Registration System is now live and accessible to users worldwide.
