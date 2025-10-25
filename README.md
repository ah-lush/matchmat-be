# Matchmat Sports Platform Backend

A complete NestJS backend for a martial arts sports platform (Judo, Karate, Taekwondo) with universal authentication, role-based profiles, and database integration.

## 🎯 About Matchmat

Matchmat is a comprehensive sports management platform specifically designed for martial arts competitions. The backend provides:
- 6 distinct user roles (Competitor, Coach, Referee, Head Referee, Organizer, Superadmin)
- Role-specific profile systems
- 3 martial arts support (Judo, Karate, Taekwondo)
- Club management
- Real-time features with WebSockets
- Payment processing with Stripe

## Features

✅ **Complete Role-Based Authentication System**
- JWT-based authentication with access & refresh tokens (15m access, 7d refresh)
- Universal registration with role-specific profiles
- 6 distinct roles: SUPERADMIN, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR
- Role-based access control (RBAC) with guards and decorators
- Protected routes and comprehensive error handling
- Password hashing with bcrypt (12 salt rounds)
- Token refresh mechanism and device-specific logout

✅ **Database Integration**
- PostgreSQL with Prisma ORM
- Type-safe database queries
- Database migrations and schema management
- User and refresh token models
- Connection ready for local and production databases

✅ **Complete S3 Integration**
- File upload with automatic UUID naming
- File deletion
- Pre-signed URL generation for downloads
- Pre-signed URL generation for uploads
- Configurable folder organization
- TypeScript support with proper typing

✅ **WebSocket Implementation**
- Real-time communication with Socket.IO
- JWT authentication for WebSocket connections
- Active user tracking and management
- Room-based messaging
- Broadcasting to all users, specific users, or roles
- WebSocket REST API for management

✅ **Stripe Payment Integration**
- Checkout session creation for payments and subscriptions
- Customer management (create, retrieve, update)
- Subscription lifecycle management (create, update, cancel)
- Webhook handling for Stripe events
- Invoice and payment method management
- Support for both one-time payments and recurring subscriptions

✅ **Cron Job Management**
- Dynamic cron job creation and management
- Start, stop, and delete jobs programmatically
- Decorator-based scheduling for static jobs
- Job status monitoring and tracking
- Support for custom timezones
- Built-in logging and error handling

✅ **Production Ready**
- Environment-based configuration
- Comprehensive error handling and logging
- Input validation with class-validator
- ESLint and Prettier configured
- TypeScript strict mode
- Global validation pipes
- OpenAPI/Swagger documentation

✅ **Developer Friendly**
- Well-structured modular architecture
- Comprehensive documentation
- Example usage patterns
- Easy to extend and customize

## Quick Start

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up PostgreSQL:**
   - Install PostgreSQL locally or use a cloud provider
   - Create a database named `nestjs_starter`

3. **Configure environment variables:**
   Update `.env` with your configuration:
   ```env
   # Database Configuration
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/nestjs_starter?schema=public"

   # JWT Configuration
   JWT_ACCESS_SECRET=your-jwt-access-secret-key
   JWT_REFRESH_SECRET=your-jwt-refresh-secret-key
   JWT_ACCESS_EXPIRATION=15m
   JWT_REFRESH_EXPIRATION=7d

   # AWS S3 Configuration
   AWS_ACCESS_KEY_ID=your-access-key-id
   AWS_SECRET_ACCESS_KEY=your-secret-access-key
   AWS_REGION=us-east-1
   AWS_S3_BUCKET_NAME=your-bucket-name

   # Stripe Configuration
   STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
   STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key
   STRIPE_WEBHOOK_SECRET=whsec_your-stripe-webhook-secret

   # Application Configuration
   PORT=3000
   NODE_ENV=development
   ```

4. **Run database migrations:**
   ```bash
   npx prisma migrate dev --name init
   ```

5. **Start the application:**
   ```bash
   npm run start:dev
   ```

## 📚 API Documentation

Once the application is running, you can access the interactive Swagger documentation at:

**http://localhost:3000/api**

The Swagger UI provides:
- Complete API endpoint documentation
- Request/response examples for all endpoints
- Interactive testing interface
- JWT authentication support (click "Authorize" to add your token)
- Schema definitions for all DTOs and models

## API Endpoints

### Authentication Endpoints

#### Register
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "Password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "Password123"
}
```

#### Refresh Token
```bash
POST /auth/refresh
Content-Type: application/json

{
  "refreshToken": "your-refresh-token"
}
```

#### Get Profile (Protected)
```bash
GET /auth/me
Authorization: Bearer your-access-token
```

#### Admin Only Endpoint (Protected)
```bash
GET /auth/admin-only
Authorization: Bearer your-access-token
```

### S3 Endpoints

#### Upload File
```bash
POST /s3/upload
Authorization: Bearer your-access-token
Content-Type: multipart/form-data

curl -X POST \
  -H "Authorization: Bearer your-access-token" \
  -F "file=@/path/to/file.jpg" \
  -F "folder=uploads" \
  http://localhost:3000/s3/upload
```

#### Delete File
```bash
DELETE /s3/delete?key=uploads/uuid.jpg
Authorization: Bearer your-access-token
```

#### Generate Download URL
```bash
GET /s3/presigned-url?key=uploads/uuid.jpg&expiresIn=3600
Authorization: Bearer your-access-token
```

#### Generate Upload URL
```bash
POST /s3/presigned-upload-url
Authorization: Bearer your-access-token
Content-Type: application/json

{
  "fileName": "document.pdf",
  "contentType": "application/pdf",
  "folder": "documents",
  "expiresIn": 3600
}
```

## 🔍 Advanced Filtering & Querying with ApiFeatures

The backend includes a powerful, reusable `ApiFeatures` class that provides advanced querying capabilities similar to MongoDB aggregation pipelines. This enables dynamic filtering, searching, pagination, sorting, and field selection across your API endpoints.

### What is ApiFeatures?

`ApiFeatures` is a chainable query builder class (`src/common/utils/api-features.ts`) that transforms query parameters into optimized Prisma queries. It handles:

- ✅ **Dynamic Filtering** - Filter by enums, booleans, strings, numbers, ranges
- ✅ **Full-Text Search** - Search across multiple fields with case-insensitive matching
- ✅ **Pagination** - Skip/limit with automatic metadata (total, hasMore, currentPage)
- ✅ **Sorting** - Sort by any field in ascending or descending order
- ✅ **Field Selection** - Return only specific fields to reduce payload size
- ✅ **Type Safety** - Full TypeScript support with proper types

### Quick Example

```bash
# Basic filter and search
GET /api/v1/users?role=COACH&isActive=true&search=john

# Advanced: Filter + Search + Pagination + Sort + Field selection
GET /api/v1/users?role=REFEREE&isVerified=true&search=john&skip=0&limit=20&sortBy=createdAt&sortOrder=desc&fields=id,email,username,role

# Result includes pagination metadata
{
  "data": [{ "id": "...", "email": "..." }],
  "skip": 0,
  "limit": 20,
  "total": 150,
  "hasMore": true,
  "pages": 8,
  "currentPage": 1
}
```

### Core Features

#### 1. **Filtering**

Filter by different data types with automatic validation:

```bash
# Enum filtering (validates against allowed values)
GET /api/v1/users?role=COACH

# Boolean filtering (accepts true/false)
GET /api/v1/users?isActive=true&isVerified=false

# String filtering (case-insensitive contains search)
GET /api/v1/users?country=Canada

# Multiple filters combined
GET /api/v1/users?role=COACH&isActive=true&country=Canada
```

**Supported Filter Types:**
- `enum` - Validates against predefined values with clear error messages
- `boolean` - Converts string "true"/"false" to boolean
- `string` - Case-insensitive partial match
- `exact` - Exact match
- `number` - Numeric value matching
- `range` - Range queries with min-max format (e.g., `10-50`)

#### 2. **Full-Text Search**

Search across multiple fields simultaneously:

```bash
# Search by email, username, firstName, or lastName
GET /api/v1/users?search=john

# Combine with filters
GET /api/v1/users?role=COACH&search=john&country=Canada
```

#### 3. **Pagination**

Efficiently paginate through large datasets:

```bash
# Skip 20 records, return 10 per page
GET /api/v1/users?skip=20&limit=10

# Default: skip=0, limit=10, max=100 per page
GET /api/v1/users

# Response includes helpful metadata
{
  "data": [...],
  "skip": 20,
  "limit": 10,
  "total": 500,
  "hasMore": true,           // More records available?
  "pages": 50,               // Total number of pages
  "currentPage": 3           // Current page number (1-indexed)
}
```

#### 4. **Sorting**

Sort results by any field:

```bash
# Sort by creation date, newest first (default)
GET /api/v1/users?sortBy=createdAt&sortOrder=desc

# Sort by name, alphabetically
GET /api/v1/users?sortBy=firstName&sortOrder=asc

# Sort by update time
GET /api/v1/users?sortBy=updatedAt&sortOrder=desc
```

**Available Sort Fields:** `createdAt`, `updatedAt`, `firstName`, `email`, and any other model field

#### 5. **Field Selection**

Return only specific fields to optimize responses:

```bash
# Return only these fields
GET /api/v1/users?fields=id,email,username,role

# Combine with other features
GET /api/v1/users?role=COACH&skip=0&limit=10&fields=id,email,firstName,role
```

**Benefits:**
- Reduced payload size
- Faster API response times
- Privacy control (exclude sensitive fields)
- Custom response shapes

### Query Parameter Reference

| Parameter | Type | Default | Max | Description |
|-----------|------|---------|-----|-------------|
| `role` | enum | - | - | Filter by user role (SUPERADMIN, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR) |
| `isActive` | boolean | - | - | Filter by active status (true/false) |
| `isVerified` | boolean | - | - | Filter by verification status |
| `country` | string | - | - | Filter by country (case-insensitive partial match) |
| `search` | string | - | - | Search across email, username, firstName, lastName |
| `skip` | number | 0 | - | Pagination offset (number of records to skip) |
| `limit` | number | 10 | 100 | Records per page (max 100) |
| `sortBy` | string | createdAt | - | Field to sort by |
| `sortOrder` | string | desc | - | Sort direction: `asc` or `desc` |
| `fields` | string | all | - | Comma-separated list of fields to return |

### Real-World Examples

```bash
# Example 1: Find active coaches in Canada
GET /api/v1/users?role=COACH&isActive=true&country=Canada

# Example 2: Search for unverified referees
GET /api/v1/users?role=REFEREE&isVerified=false&limit=50

# Example 3: Get most recently updated competitors (page 2)
GET /api/v1/users?role=COMPETITOR&sortBy=updatedAt&sortOrder=desc&skip=20&limit=10

# Example 4: Search for "john" and only return id, email, name
GET /api/v1/users?search=john&fields=id,email,firstName,lastName&limit=5

# Example 5: Complex multi-filter query
GET /api/v1/users?role=COACH&isActive=true&isVerified=true&country=Canada&search=smith&sortBy=createdAt&skip=0&limit=20&fields=id,email,firstName,lastName,role

# Example 6: Get first 100 verified users sorted alphabetically
GET /api/v1/users?isVerified=true&sortBy=firstName&sortOrder=asc&limit=100
```

### Implementation: How to Add ApiFeatures to New Endpoints

The ApiFeatures class is designed to be reusable across your entire application. Here's how to add it to a new endpoint:

**1. Create a flexible Query DTO:**
```typescript
// src/your-module/dto/query.dto.ts
import { IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class YourQueryDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @Type(() => Number)
  skip?: number;

  @IsOptional()
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;

  // ... other optional filters
}
```

**2. Use ApiFeatures in your service:**
```typescript
// src/your-module/your.service.ts
import { ApiFeatures, FilterBuilder } from '../common/utils/api-features';

async getItems(query: YourQueryDto) {
  const apiFeatures = new ApiFeatures(query)
    .filter([
      FilterBuilder.enum('status', ['ACTIVE', 'INACTIVE', 'PENDING']),
      FilterBuilder.string('name'),
    ])
    .search(['name', 'description', 'email'])
    .sort('createdAt')
    .selectFields(['id', 'name', 'status', 'createdAt'])
    .paginate();

  const builtQuery = apiFeatures.build();
  const total = await this.prisma.yourModel.count({ where: builtQuery.where });

  const data = await this.prisma.yourModel.findMany({
    where: builtQuery.where,
    select: builtQuery.select,
    orderBy: builtQuery.orderBy,
    skip: builtQuery.skip,
    take: builtQuery.take,
  });

  return {
    data,
    ...apiFeatures.getPaginationMeta(total),
  };
}
```

**3. Use in your controller:**
```typescript
// src/your-module/your.controller.ts
@Get()
async getItems(@Query() query: YourQueryDto) {
  return await this.yourService.getItems(query);
}
```

### Error Handling

ApiFeatures includes built-in validation for all filters:

```bash
# Invalid enum value - returns 400 with clear message
GET /api/v1/users?role=INVALID_ROLE
# Response: 400 Bad Request
# "Invalid value for role. Allowed values: SUPERADMIN, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR"

# Invalid sort order - returns 400
GET /api/v1/users?sortOrder=middle
# Response: 400 Bad Request
# "sortOrder must be \"asc\" or \"desc\""

# Empty filter values are ignored gracefully
GET /api/v1/users?role=&isActive=
# Returns: All users (filters ignored, no error)
```

### FilterBuilder Helper Class

`FilterBuilder` provides a convenient way to configure filters:

```typescript
FilterBuilder.enum(field, allowedValues)      // Strict enum validation
FilterBuilder.boolean(field)                   // String to boolean conversion
FilterBuilder.string(field)                    // Case-insensitive partial match
FilterBuilder.exact(field)                     // Exact match
FilterBuilder.number(field)                    // Numeric matching
FilterBuilder.range(field)                     // Range queries (min-max)
```

---

## Usage in Your Services

### Authentication in Services
```typescript
import { Injectable } from '@nestjs/common';
import { AuthService } from './auth/auth.service';
import { S3Service } from './s3/s3.service';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';
import { Roles } from './auth/decorators/roles.decorator';
import { GetUser } from './auth/decorators/user.decorator';
import { UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';

@Injectable()
export class UserService {
  constructor(
    private readonly authService: AuthService,
    private readonly s3Service: S3Service,
  ) {}

  @UseGuards(JwtAuthGuard)
  async uploadProfilePicture(
    @GetUser('id') userId: string,
    file: Express.Multer.File,
  ) {
    return await this.s3Service.uploadFile(file, `profiles/${userId}`);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  async adminOnlyFunction() {
    // This function can only be called by admins
    return 'Admin only data';
  }
}
```

## Project Structure

```
src/
├── auth/
│   ├── decorators/
│   │   ├── roles.decorator.ts   # Role-based access decorator
│   │   └── user.decorator.ts    # User extraction decorator
│   ├── dto/
│   │   └── auth.dto.ts         # Authentication DTOs
│   ├── guards/
│   │   ├── jwt-auth.guard.ts   # JWT authentication guard
│   │   └── roles.guard.ts      # Role-based authorization guard
│   ├── strategies/
│   │   └── jwt.strategy.ts     # JWT passport strategy
│   ├── auth.controller.ts      # Authentication endpoints
│   ├── auth.service.ts         # Authentication business logic
│   ├── auth.module.ts          # Authentication module
│   └── jwt.service.ts          # JWT token management
├── config/
│   └── configuration.ts        # Environment configuration with types
├── prisma/
│   ├── prisma.service.ts       # Prisma ORM service
│   └── prisma.module.ts        # Prisma module (global)
├── s3/
│   ├── s3.controller.ts        # S3 API endpoints
│   ├── s3.service.ts           # S3 operations service
│   ├── s3.module.ts            # S3 module
│   └── s3-example.service.ts   # Usage examples
├── websocket/
│   ├── guards/
│   │   └── ws-jwt.guard.ts     # WebSocket JWT authentication guard
│   ├── interfaces/
│   │   └── socket-user.interface.ts # Socket user interface
│   ├── websocket.gateway.ts    # WebSocket gateway
│   ├── socket-manager.service.ts # Socket connection management
│   ├── websocket.controller.ts # WebSocket REST API
│   ├── websocket.module.ts     # WebSocket module
│   └── README.md               # WebSocket documentation
├── stripe/
│   ├── dto/
│   │   ├── create-checkout-session.dto.ts
│   │   ├── create-customer.dto.ts
│   │   ├── create-subscription.dto.ts
│   │   ├── update-subscription.dto.ts
│   │   └── cancel-subscription.dto.ts
│   ├── stripe.service.ts       # Core Stripe operations
│   ├── stripe.controller.ts    # Stripe API endpoints
│   ├── stripe-webhook.service.ts # Webhook event handling
│   ├── stripe.module.ts        # Stripe module
│   └── README.md               # Stripe documentation
├── cron/
│   ├── cron.service.ts         # Cron job management service
│   ├── cron.module.ts          # Cron module
│   └── cron-example.service.ts # Usage examples
├── app.controller.ts
├── app.service.ts
├── app.module.ts               # Main app module
└── main.ts                     # Application entry point

prisma/
└── schema.prisma               # Database schema definition
```

## Available Scripts

- `npm run start` - Start the application
- `npm run start:dev` - Start in development mode with hot reload
- `npm run build` - Build the application
- `npm run test` - Run tests
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- **Swagger Documentation**: Available at `http://localhost:3000/api` when running

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `JWT_ACCESS_SECRET` | JWT access token secret | Yes | - |
| `JWT_REFRESH_SECRET` | JWT refresh token secret | Yes | - |
| `JWT_ACCESS_EXPIRATION` | Access token expiry time | No | `15m` |
| `JWT_REFRESH_EXPIRATION` | Refresh token expiry time | No | `7d` |
| `AWS_ACCESS_KEY_ID` | AWS Access Key ID | Yes | - |
| `AWS_SECRET_ACCESS_KEY` | AWS Secret Access Key | Yes | - |
| `AWS_REGION` | AWS Region | No | `us-east-1` |
| `AWS_S3_BUCKET_NAME` | S3 Bucket Name | Yes | - |
| `STRIPE_SECRET_KEY` | Stripe secret key (test: sk_test_...) | Yes | - |
| `STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (test: pk_test_...) | Yes | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes | - |
| `PORT` | Application port | No | `3000` |
| `NODE_ENV` | Environment | No | `development` |

## Available Service Methods

### Authentication Service
- `register(registerDto)` - Register a new user
- `login(loginDto)` - Login user and return tokens
- `refreshTokens(refreshToken)` - Refresh access token
- `logout(refreshToken)` - Logout user (invalidate refresh token)
- `logoutAll(userId)` - Logout user from all devices
- `getUserById(id)` - Get user by ID
- `updateUserRole(userId, role)` - Update user role (admin only)

### S3 Service Methods
- `uploadFile(file, folder?)` - Upload a file to S3
- `deleteFile(key)` - Delete a file from S3
- `generatePreSignedUrl(key, expiresIn?)` - Generate download URL
- `generatePreSignedUploadUrl(fileName, contentType, folder?, expiresIn?)` - Generate upload URL

### WebSocket Service Methods
- `addUser(socket, user)` - Add authenticated user to active connections
- `removeUser(socketId)` - Remove user from active connections
- `getAllActiveUsers()` - Get list of all connected users
- `sendToUser(userId, event, data)` - Send message to specific user
- `broadcastToAll(event, data)` - Broadcast message to all users
- `broadcastToRole(role, event, data)` - Send message to users with specific role

### Stripe Service Methods
- `createCheckoutSession(params)` - Create payment/subscription checkout session
- `createCustomer(params)` - Create Stripe customer
- `createSubscription(params)` - Create subscription
- `updateSubscription(subscriptionId, params)` - Update subscription
- `cancelSubscription(subscriptionId, immediately?)` - Cancel subscription
- `getCustomerSubscriptions(customerId)` - Get customer's subscriptions
- `getInvoices(customerId)` - Get customer's invoices

### Cron Service Methods
- `addCronJob(name, cronTime, callback, timezone?)` - Dynamically add a cron job
- `deleteCronJob(name)` - Remove a cron job
- `stopCronJob(name)` - Stop a cron job without removing it
- `startCronJob(name)` - Start a previously stopped cron job
- `getCronJobs()` - Get list of all registered cron job names
- `cronJobExists(name)` - Check if a cron job exists
- `getCronJobStatus(name)` - Get detailed status of a specific cron job
- `getAllCronJobsStatus()` - Get status of all registered cron jobs

## Cron Job Usage Examples

### Using the Cron Service Directly
```typescript
import { Injectable } from '@nestjs/common';
import { CronService } from './cron/cron.service';

@Injectable()
export class TaskService {
  constructor(private cronService: CronService) {}

  setupDailyCleanup() {
    this.cronService.addCronJob(
      'daily-cleanup',
      '0 0 * * *', // Every day at midnight
      () => {
        console.log('Running daily cleanup...');
        // Your cleanup logic here
      },
      'UTC'
    );
  }

  setupHourlySync() {
    this.cronService.addCronJob(
      'hourly-sync',
      '0 * * * *', // Every hour
      async () => {
        console.log('Running hourly sync...');
        // Your sync logic here
      }
    );
  }

  manageJobs() {
    // Stop a job
    this.cronService.stopCronJob('daily-cleanup');

    // Start a job
    this.cronService.startCronJob('daily-cleanup');

    // Get job status
    const status = this.cronService.getCronJobStatus('daily-cleanup');
    console.log(status);
    // { name: 'daily-cleanup', running: true, lastDate: Date, nextDate: Date }

    // Get all jobs
    const allJobs = this.cronService.getAllCronJobsStatus();

    // Delete a job
    this.cronService.deleteCronJob('daily-cleanup');
  }
}
```

### Using Cron Decorators (Static Jobs)
```typescript
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class TaskService {
  private readonly logger = new Logger(TaskService.name);

  // Run every day at midnight
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  handleDailyTask() {
    this.logger.debug('Running daily task at midnight');
    // Your logic here
  }

  // Run every 30 minutes
  @Cron('0 */30 * * * *')
  handleEvery30Minutes() {
    this.logger.debug('Running task every 30 minutes');
    // Your logic here
  }

  // Run every Monday at 9 AM
  @Cron('0 0 9 * * 1')
  handleWeeklyReport() {
    this.logger.debug('Generating weekly report');
    // Your logic here
  }
}
```

### Cron Expression Examples
```
'0 0 * * * *'       // Every hour
'0 */30 * * * *'    // Every 30 minutes
'0 0 0 * * *'       // Every day at midnight
'0 0 9 * * 1-5'     // Weekdays at 9 AM
'0 0 0 1 * *'       // First day of every month at midnight
'0 0 12 * * 0'      // Every Sunday at noon
```

### Available CronExpression Constants
- `CronExpression.EVERY_SECOND` - Every second
- `CronExpression.EVERY_5_SECONDS` - Every 5 seconds
- `CronExpression.EVERY_10_SECONDS` - Every 10 seconds
- `CronExpression.EVERY_30_SECONDS` - Every 30 seconds
- `CronExpression.EVERY_MINUTE` - Every minute
- `CronExpression.EVERY_5_MINUTES` - Every 5 minutes
- `CronExpression.EVERY_10_MINUTES` - Every 10 minutes
- `CronExpression.EVERY_30_MINUTES` - Every 30 minutes
- `CronExpression.EVERY_HOUR` - Every hour
- `CronExpression.EVERY_DAY_AT_MIDNIGHT` - Every day at 00:00
- `CronExpression.EVERY_WEEK` - Every week
- `CronExpression.EVERY_MONTH` - Every month
- `CronExpression.EVERY_YEAR` - Every year

## Database Schema

### User Model
```typescript
interface User {
  id: string;           // CUID
  email: string;        // Unique
  username: string;     // Unique
  password: string;     // Hashed with bcrypt
  firstName?: string;
  lastName?: string;
  role: Role;           // USER | ADMIN | MODERATOR
  isActive: boolean;    // Default: true
  createdAt: Date;
  updatedAt: Date;
}
```

### Roles
- `SUPERADMIN` - Platform administrator with full access
- `COACH` - Sports coach (can be affiliated with clubs)
- `REFEREE` - Sports official/referee
- `HEAD_REFEREE` - Senior referee overseeing other referees
- `ORGANIZER` - Event/competition organizer
- `COMPETITOR` - Athlete (default role, can be club member or independent)

### Role-Specific Profiles
Each role (except SUPERADMIN and ORGANIZER for now) has additional profile data:
- **CompetitorProfile** - Personal, physical, and sports details
- **CoachProfile** - Bio, specializations, certifications
- **RefereeProfile** - License, qualifications, region
- **HeadRefereeProfile** - Senior referee details and assignments

## 📚 Documentation

### Main Documentation
Comprehensive documentation is organized in the `/docs` folder:

- **docs/README.md** - Documentation index and quick navigation
- **docs/IMPLEMENTATION_SUMMARY.md** - Complete overview of auth system
- **docs/AUTHENTICATION_SETUP.md** - Detailed setup guide and API reference
- **docs/PRISMA_GUIDE.md** - Prisma ORM tutorial and database management
- **docs/API_EXAMPLES.md** - cURL and Postman examples for testing

### Module-Specific Documentation
- **src/websocket/README.md**: WebSocket implementation guide and examples
- **src/stripe/README.md**: Stripe payment integration documentation

### Interactive Documentation
- **Interactive Swagger Documentation**: Available at `http://localhost:3000/api` when running
- Test all endpoints directly from your browser with built-in Swagger UI

## Getting Stripe Credentials

1. **Create a Stripe Account**: Sign up at [stripe.com](https://stripe.com)

2. **Get Test Keys**: Go to [Stripe Dashboard → API Keys](https://dashboard.stripe.com/test/apikeys)
   - Copy your **Publishable key** (starts with `pk_test_`)
   - Copy your **Secret key** (starts with `sk_test_`)

3. **Set up Webhooks**:
   - Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/test/webhooks)
   - Create endpoint: `https://yourdomain.com/stripe/webhooks`
   - For local development, use [Stripe CLI](https://stripe.com/docs/stripe-cli):
     ```bash
     stripe listen --forward-to localhost:3000/stripe/webhooks
     ```
   - Copy the webhook signing secret (starts with `whsec_`)

4. **Update Environment Variables**: Replace the placeholder values in your `.env` file

## License

This project is licensed under the UNLICENSED License.
