# Deployment Guide

This guide covers deploying the Printify MCP Server to various cloud platforms.

## Table of Contents

- [Stainless Deployment](#stainless-deployment)
- [Heroku Deployment](#heroku-deployment)
- [Railway Deployment](#railway-deployment)
- [AWS Lambda Deployment](#aws-lambda-deployment)
- [Docker Deployment](#docker-deployment)

---

## Stainless Deployment

Stainless is a platform optimized for deploying API services and MCP servers.

### Prerequisites

- Stainless account
- Git repository with your code
- Printify API token

### Steps

1. **Push your code to a Git repository** (GitHub, GitLab, etc.)

2. **Connect your repository to Stainless**
   - Log in to Stainless dashboard
   - Create a new project
   - Connect your Git repository

3. **Configure environment variables**
   - In Stainless dashboard, go to your project settings
   - Add environment variable:
     - `PRINTIFY_API_TOKEN`: Your Printify API token

4. **Configure build settings**
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Node version: 20.x

5. **Deploy**
   - Stainless will automatically build and deploy your server
   - The MCP server will be accessible via the provided endpoint

6. **Connect to Manus**
   - Use the Stainless-provided connection details
   - Configure in your MCP client settings

---

## Heroku Deployment

### Prerequisites

- Heroku account
- Heroku CLI installed

### Steps

1. **Create a Heroku app**

```bash
heroku create your-printify-mcp-server
```

2. **Set environment variables**

```bash
heroku config:set PRINTIFY_API_TOKEN=your_token_here
```

3. **Create a Procfile**

Create a file named `Procfile` in the root directory:

```
worker: npm start
```

4. **Deploy**

```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

5. **Scale the worker**

```bash
heroku ps:scale worker=1
```

---

## Railway Deployment

Railway provides a simple deployment experience with automatic builds.

### Steps

1. **Create a new project on Railway**
   - Visit [railway.app](https://railway.app)
   - Click "New Project"
   - Select "Deploy from GitHub repo"

2. **Connect your repository**
   - Authorize Railway to access your GitHub
   - Select your printify-mcp-server repository

3. **Configure environment variables**
   - In Railway dashboard, go to Variables
   - Add: `PRINTIFY_API_TOKEN`

4. **Configure build**
   - Railway auto-detects Node.js projects
   - Build command: `npm install && npm run build`
   - Start command: `npm start`

5. **Deploy**
   - Railway automatically deploys on git push
   - Monitor deployment in the dashboard

---

## AWS Lambda Deployment

For serverless deployment, you can adapt the MCP server to run on AWS Lambda.

### Prerequisites

- AWS account
- AWS CLI configured
- Serverless Framework or AWS SAM

### Steps

1. **Install Serverless Framework**

```bash
npm install -g serverless
```

2. **Create serverless.yml**

```yaml
service: printify-mcp-server

provider:
  name: aws
  runtime: nodejs20.x
  region: us-east-1
  environment:
    PRINTIFY_API_TOKEN: ${env:PRINTIFY_API_TOKEN}

functions:
  mcp:
    handler: dist/index.handler
    events:
      - http:
          path: /
          method: ANY
```

3. **Modify index.ts for Lambda**

Add a Lambda handler wrapper at the end of `src/index.ts`:

```typescript
export const handler = async (event: any, context: any) => {
  // Lambda handler implementation
  // This requires adapting the stdio transport to HTTP
};
```

4. **Deploy**

```bash
serverless deploy
```

**Note**: MCP servers typically use stdio transport, which may require adaptation for Lambda's HTTP-based invocation model.

---

## Docker Deployment

Deploy the MCP server as a Docker container.

### Create Dockerfile

Create a file named `Dockerfile` in the root directory:

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Set environment variables
ENV NODE_ENV=production

# Run the server
CMD ["npm", "start"]
```

### Create .dockerignore

```
node_modules
dist
.env
.git
*.log
```

### Build and Run

```bash
# Build the image
docker build -t printify-mcp-server .

# Run the container
docker run -e PRINTIFY_API_TOKEN=your_token_here printify-mcp-server
```

### Deploy to Container Platforms

**Google Cloud Run:**

```bash
gcloud run deploy printify-mcp-server \
  --source . \
  --set-env-vars PRINTIFY_API_TOKEN=your_token_here
```

**AWS ECS/Fargate:**

1. Push image to ECR
2. Create ECS task definition
3. Set environment variables
4. Deploy service

**Azure Container Instances:**

```bash
az container create \
  --resource-group myResourceGroup \
  --name printify-mcp-server \
  --image your-registry/printify-mcp-server \
  --environment-variables PRINTIFY_API_TOKEN=your_token_here
```

---

## Environment Variables

All deployment methods require setting the following environment variable:

| Variable | Required | Description |
|----------|----------|-------------|
| `PRINTIFY_API_TOKEN` | Yes | Your Printify API personal access token |

---

## Health Checks and Monitoring

For production deployments, consider:

1. **Health Check Endpoint**: Add a simple HTTP endpoint for health checks
2. **Logging**: Use structured logging (e.g., Winston, Pino)
3. **Monitoring**: Set up monitoring with services like:
   - Datadog
   - New Relic
   - AWS CloudWatch
   - Sentry (for error tracking)

---

## Scaling Considerations

- **Rate Limits**: Printify has API rate limits (600 req/min global, 100 req/min for catalog)
- **Concurrent Requests**: Implement request queuing if needed
- **Caching**: Consider caching catalog data (blueprints, print providers) as they change infrequently

---

## Security Best Practices

1. **Never commit API tokens** to version control
2. **Use secrets management** services:
   - AWS Secrets Manager
   - HashiCorp Vault
   - Cloud provider secret stores
3. **Rotate tokens** periodically
4. **Use HTTPS** for all communications
5. **Implement rate limiting** on your end to avoid hitting API limits

---

## Troubleshooting

### Server won't start

- Check that `PRINTIFY_API_TOKEN` is set correctly
- Verify Node.js version (20.x recommended)
- Check logs for error messages

### Connection issues

- Ensure the server is accessible from your MCP client
- Check firewall rules
- Verify network connectivity

### API errors

- Verify your Printify API token is valid
- Check Printify API status
- Review rate limit errors

---

## Support

For deployment-specific issues:
- **Stainless**: Contact Stainless support
- **Heroku**: Check Heroku documentation
- **Railway**: Visit Railway community
- **AWS**: Consult AWS documentation

For MCP server issues, open an issue in the repository.

