# Deployment Guide - Serverless Sentiment Analysis API

This guide provides step-by-step instructions for deploying the Serverless Sentiment Analysis API to AWS.

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] **AWS Account** with administrator access or appropriate IAM permissions
- [ ] **Node.js** v18.x or later installed
- [ ] **npm** or **yarn** package manager
- [ ] **AWS CLI** v2.x installed and configured
- [ ] **OpenAI API Key** with GPT-4 access
- [ ] **Git** (optional, for cloning)
- [ ] Terminal/Command Line access

## 🔧 Step 1: Install Node.js

### macOS
```bash
# Using Homebrew
brew install node@18

# Verify installation
node --version  # Should show v18.x.x
npm --version
```

### Windows
1. Download Node.js 18.x LTS from [nodejs.org](https://nodejs.org/)
2. Run the installer
3. Verify in Command Prompt:
```cmd
node --version
npm --version
```

### Linux (Ubuntu/Debian)
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
node --version
npm --version
```

## ☁️ Step 2: Configure AWS CLI

### Install AWS CLI

**macOS:**
```bash
brew install awscli
```

**Windows:**
Download from [AWS CLI Installer](https://awscli.amazonaws.com/AWSCLIV2.msi)

**Linux:**
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### Configure AWS Credentials

1. **Create IAM User in AWS Console:**
   - Go to [AWS IAM Console](https://console.aws.amazon.com/iam/)
   - Click "Users" → "Add users"
   - Username: `serverless-deploy-user`
   - Access type: Check "Programmatic access"
   - Click "Next: Permissions"

2. **Attach Policies:**
   
   Attach these managed policies (for development):
   - `AWSLambdaFullAccess`
   - `IAMFullAccess`
   - `AmazonAPIGatewayAdministrator`
   - `AmazonDynamoDBFullAccess`
   - `CloudWatchLogsFullAccess`
   - `AWSCloudFormationFullAccess`

   **⚠️ Production Note**: Create a custom policy with minimal permissions in production.

3. **Save Credentials:**
   - Download the CSV file with Access Key ID and Secret Access Key
   - **Keep these secure!**

4. **Configure AWS CLI:**
```bash
aws configure

# Enter when prompted:
# AWS Access Key ID: [Your Access Key]
# AWS Secret Access Key: [Your Secret Key]
# Default region name: us-east-1
# Default output format: json
```

5. **Verify Configuration:**
```bash
aws sts get-caller-identity

# Should output your account details
```

## 🔑 Step 3: Get OpenAI API Key

1. **Sign up for OpenAI:**
   - Go to [platform.openai.com](https://platform.openai.com/)
   - Create an account or log in

2. **Create API Key:**
   - Navigate to [API Keys](https://platform.openai.com/api-keys)
   - Click "Create new secret key"
   - Name it: `sentiment-analysis-api`
   - **Copy the key immediately** (you won't see it again!)
   - Starts with `sk-proj-...`

3. **Add Billing:**
   - Go to [Billing](https://platform.openai.com/account/billing)
   - Add a payment method
   - GPT-4 requires paid account

4. **Verify GPT-4 Access:**
   - Check [Models](https://platform.openai.com/docs/models) page
   - Ensure GPT-4 is available for your account

## 📦 Step 4: Project Setup

### Clone or Download Project

```bash
# Navigate to your workspace
cd ~/Learning/ABHISHEK

# The project files are already in this directory
ls -la

# You should see:
# - package.json
# - serverless.yml
# - src/
# - scripts/
# - etc.
```

### Install Dependencies

```bash
# Install Node.js dependencies
npm install

# This will install:
# - serverless framework
# - aws-sdk
# - axios
# - uuid
# - dotenv
# - and other dependencies
```

### Install Serverless Framework Globally (Optional)

```bash
npm install -g serverless

# Verify installation
serverless --version
```

## ⚙️ Step 5: Configure Environment Variables

### Create .env File

```bash
# Copy the example file
cp .env.example .env

# Edit the file
nano .env
# or
vim .env
# or use any text editor
```

### Add Your Configuration

Edit `.env` and add your actual values:

```bash
# OpenAI API Configuration
OPENAI_API_KEY=sk-proj-your-actual-openai-key-here

# API Authentication (create a strong random key)
API_KEY=your-custom-strong-api-key-here

# AWS Configuration
AWS_REGION=us-east-1
AWS_PROFILE=default

# DynamoDB Table (will be auto-created)
REVIEWS_TABLE=sentiment-analysis-api-reviews-dev
```

### Generate Strong API Key

```bash
# Generate a random API key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Copy the output to your .env file as API_KEY
```

### Important Security Notes

- **Never commit `.env` to Git** (it's already in `.gitignore`)
- Keep your OpenAI API key secure
- Use strong, unique API keys
- Rotate keys regularly in production

## 🚀 Step 6: Deploy to AWS

### Deploy the Stack

```bash
# Deploy to development environment
npm run deploy:dev

# Or use serverless directly
serverless deploy --stage dev --verbose
```

### Deployment Process

The deployment will:
1. ✅ Package your Lambda functions
2. ✅ Create CloudFormation stack
3. ✅ Create DynamoDB table
4. ✅ Create Lambda function
5. ✅ Create API Gateway
6. ✅ Set up IAM roles and permissions
7. ✅ Output API endpoint URL

### Expected Output

```
Deploying sentiment-analysis-api to stage dev (us-east-1)

✔ Service deployed to stack sentiment-analysis-api-dev (90s)

endpoints:
  POST - https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/dev/analyze
functions:
  analyzeReviews: sentiment-analysis-api-dev-analyzeReviews (2.1 MB)

Stack Outputs:
  ReviewsTableName: sentiment-analysis-api-reviews-dev
  ApiEndpoint: https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/dev
```

### Save Important Information

**Copy and save:**
- API Endpoint URL
- DynamoDB Table Name
- Lambda Function Name

## 📊 Step 7: Seed the Database

### Run Seed Script

```bash
npm run seed
```

### Expected Output

```
Starting to seed reviews...
Table name: sentiment-analysis-api-reviews-dev
Total reviews to insert: 100
Progress: 25/100 reviews inserted
Progress: 50/100 reviews inserted
Progress: 75/100 reviews inserted
Progress: 100/100 reviews inserted

✅ Successfully seeded all 100 reviews!

Review distribution:
- Staff behavior: 20 reviews (15 positive, 5 negative)
- Cleanliness: 15 reviews (10 positive, 5 negative)
- Taste/Food quality: 25 reviews (20 positive, 5 negative)
- Ambience: 15 reviews (12 positive, 3 negative)
- Family suitability: 10 reviews (8 positive, 2 negative)
- Noise levels: 10 reviews (5 positive, 5 negative)
- Pricing: 15 reviews (6 positive, 9 negative)
- Mixed/General: 5 reviews

✅ Seed script completed successfully!
```

### Verify Data in AWS Console

1. Go to [DynamoDB Console](https://console.aws.amazon.com/dynamodb/)
2. Click "Tables" → `sentiment-analysis-api-reviews-dev`
3. Click "Explore table items"
4. You should see 100 items

## 🧪 Step 8: Test the API

### Test with curl

```bash
# Replace with your actual API endpoint and API key
export API_ENDPOINT="https://xxxxxxxxxx.execute-api.us-east-1.amazonaws.com/dev"
export API_KEY="your-custom-api-key-from-env-file"

# Test taste analysis
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "taste"}'
```

### Expected Response

```json
{
  "subject": "taste",
  "percentage": 80.0,
  "positiveReviewCount": 20,
  "totalReviews": 100,
  "analyzedAt": "2026-01-10T12:34:56.789Z"
}
```

### Test All Subjects

```bash
# Staff behavior
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "staff behavior"}'

# Cleanliness
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "cleanliness"}'

# Ambience
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "ambience"}'

# Pricing
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "pricing"}'
```

### Test Error Cases

```bash
# Invalid subject
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: ${API_KEY}" \
  -d '{"subject": "invalid"}'

# Missing API key
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -d '{"subject": "taste"}'

# Invalid API key
curl -X POST "${API_ENDPOINT}/analyze" \
  -H "Content-Type: application/json" \
  -H "x-api-key: wrong-key" \
  -d '{"subject": "taste"}'
```

## 📱 Step 9: Test with Postman

### Import to Postman

1. Open Postman
2. Create new request
3. **Method**: POST
4. **URL**: `https://your-api-endpoint/dev/analyze`
5. **Headers**:
   - `Content-Type`: `application/json`
   - `x-api-key`: `your-api-key`
6. **Body** (raw JSON):
```json
{
  "subject": "taste"
}
```
7. Click **Send**

### Save as Collection

1. Save the request
2. Create variations for each subject
3. Share collection with team

## 🔍 Step 10: Monitor and Debug

### View Lambda Logs

```bash
# View logs in real-time
npm run logs

# Or use serverless directly
serverless logs -f analyzeReviews -t

# View logs in AWS Console
# Go to CloudWatch → Log groups → /aws/lambda/sentiment-analysis-api-dev-analyzeReviews
```

### Monitor in AWS Console

1. **Lambda Console**:
   - Go to [Lambda Console](https://console.aws.amazon.com/lambda/)
   - Find your function
   - View metrics, logs, and configuration

2. **API Gateway Console**:
   - Go to [API Gateway Console](https://console.aws.amazon.com/apigateway/)
   - View your API
   - Check stages and logs

3. **DynamoDB Console**:
   - Go to [DynamoDB Console](https://console.aws.amazon.com/dynamodb/)
   - Monitor read/write capacity
   - View metrics

4. **CloudWatch Console**:
   - Go to [CloudWatch Console](https://console.aws.amazon.com/cloudwatch/)
   - View logs and metrics
   - Set up alarms

## 🔄 Step 11: Update and Redeploy

### Make Code Changes

```bash
# Edit your code
vim src/handlers/analyzeReviews.js

# Deploy changes
npm run deploy:dev
```

### Update Environment Variables

```bash
# Edit .env
vim .env

# Redeploy to pick up new environment variables
npm run deploy:dev
```

### Reseed Database

```bash
# Clear and reseed (if needed)
npm run seed
```

## 🧹 Step 12: Cleanup (Optional)

### Remove All Resources

```bash
# Remove entire stack
npm run remove

# Or use serverless directly
serverless remove --stage dev
```

This will delete:
- Lambda functions
- API Gateway
- DynamoDB table (and all data!)
- CloudFormation stack
- IAM roles

## 🌍 Deploy to Production

### Production Deployment

```bash
# Create production environment variables
cp .env .env.production
vim .env.production

# Deploy to production
npm run deploy:prod
```

### Production Checklist

- [ ] Use separate AWS account or isolated environment
- [ ] Enable CloudWatch alarms
- [ ] Set up API Gateway usage plans
- [ ] Configure rate limiting
- [ ] Enable X-Ray tracing
- [ ] Set up CI/CD pipeline
- [ ] Implement proper IAM policies
- [ ] Enable DynamoDB backups
- [ ] Configure VPC (if needed)
- [ ] Set up monitoring and alerting

## 🚨 Troubleshooting

### Issue: Deployment Fails with "Access Denied"

**Solution:**
```bash
# Verify AWS credentials
aws sts get-caller-identity

# Reconfigure if needed
aws configure

# Check IAM permissions
```

### Issue: "Cannot find module 'aws-sdk'"

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Issue: Lambda Timeout

**Solution:**
```yaml
# Edit serverless.yml
provider:
  timeout: 60  # Increase from 30 to 60 seconds
```

### Issue: OpenAI API Errors

**Solution:**
```bash
# Verify API key
echo $OPENAI_API_KEY

# Test directly
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

### Issue: No Reviews Found

**Solution:**
```bash
# Check table exists
aws dynamodb describe-table \
  --table-name sentiment-analysis-api-reviews-dev

# Reseed
npm run seed
```

### Issue: CORS Errors

**Solution:**
- CORS is already enabled in `serverless.yml`
- Check browser console for specific error
- Verify API Gateway CORS settings in AWS Console

## 📊 Cost Monitoring

### Set Up Billing Alerts

1. Go to [AWS Billing Console](https://console.aws.amazon.com/billing/)
2. Click "Billing preferences"
3. Enable "Receive Billing Alerts"
4. Go to [CloudWatch](https://console.aws.amazon.com/cloudwatch/)
5. Create alarm for estimated charges

### Monitor OpenAI Usage

1. Go to [OpenAI Usage](https://platform.openai.com/usage)
2. Set usage limits
3. Monitor token consumption

## 🎯 Success Criteria

✅ **Deployment Successful** if:
- CloudFormation stack created
- Lambda function deployed
- API Gateway endpoint accessible
- DynamoDB table created
- 100 reviews seeded
- API responds to requests
- Sentiment analysis returns results

## 📞 Getting Help

If you encounter issues:

1. **Check Logs**: Always start with CloudWatch logs
2. **AWS Documentation**: [AWS Docs](https://docs.aws.amazon.com/)
3. **Serverless Framework**: [Serverless Docs](https://www.serverless.com/framework/docs)
4. **OpenAI Support**: [OpenAI Help](https://help.openai.com/)

## 🎉 Next Steps

After successful deployment:

1. ✅ Test all subjects
2. ✅ Monitor costs
3. ✅ Set up alerts
4. ✅ Document your API endpoint
5. ✅ Share with stakeholders
6. ✅ Consider enhancements (caching, analytics, etc.)

---

**Congratulations!** 🎊 Your Serverless Sentiment Analysis API is now live on AWS!


