# Users Management Module

A comprehensive user management system for the Matchmat martial arts platform with support for 6 different user roles and role-specific profiles.

## 📋 Quick Start

### Module Overview

The Users Module provides:
- **Complete CRUD operations** for user management
- **Role-specific profile management** (Competitor, Coach, Referee, Head Referee, Organizer, Superadmin)
- **Advanced filtering & pagination** for user lists
- **Admin controls** for user verification, status management, and role assignment

### Installation

The module is already integrated into the app. Just ensure it's imported in `app.module.ts`:

```typescript
import { UsersModule } from './users/users.module';

@Module({
  imports: [UsersModule, ...],
})
export class AppModule {}
```

---

## 🔌 Core Endpoints

### User Management

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/users` | List all users (paginated, filtered) | SUPERADMIN |
| GET | `/api/v1/users/:id` | Get user details | Any User |
| GET | `/api/v1/users/:id/profile` | Get user with profile data | Any User |
| PUT | `/api/v1/users/:id` | Update user basic info | Any User |
| DELETE | `/api/v1/users/:id` | Soft delete user | SUPERADMIN |
| PATCH | `/api/v1/users/:id/status` | Ban/suspend/activate user | SUPERADMIN |

### Profile Management

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| PUT | `/api/v1/users/:id/profile` | Update role-specific profile | Any User |

### Admin Operations

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/users/role/:role` | Get all users with specific role | SUPERADMIN |
| PATCH | `/api/v1/users/:id/role` | Change user role | SUPERADMIN |
| PATCH | `/api/v1/users/:id/verify` | Mark user as verified | SUPERADMIN |
| POST | `/api/v1/users/search` | Advanced search | SUPERADMIN |

---

## 🎯 Usage Examples

### 1. List All Users with Filters

```bash
GET /api/v1/users?role=COACH&isActive=true&limit=10&skip=0
```

**Query Parameters:**
- `role` - Filter by role (SUPERADMIN, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR)
- `isActive` - Filter by active status (true/false)
- `isVerified` - Filter by verification status
- `search` - Search by email, username, firstName, lastName
- `skip` - Pagination offset (default: 0)
- `limit` - Records per page (default: 10, max: 100)
- `sortBy` - Sort field (createdAt, updatedAt, firstName, email)
- `sortOrder` - asc or desc (default: desc)

### 2. Get User with Profile

```bash
GET /api/v1/users/user-id-123/profile

Response:
{
  "user": {
    "id": "user-id-123",
    "email": "john@example.com",
    "username": "johndoe",
    "role": "COMPETITOR",
    "isActive": true,
    "isVerified": false
  },
  "profile": {
    "gender": "MALE",
    "dateOfBirth": "1990-01-15",
    "height": 180,
    "weight": 75,
    "martialArts": ["JUDO", "KARATE"]
  }
}
```

### 3. Update Competitor Profile

```bash
PUT /api/v1/users/user-id-123/profile
Content-Type: application/json

{
  "role": "COMPETITOR",
  "data": {
    "gender": "MALE",
    "dateOfBirth": "1990-01-15",
    "height": 180,
    "weight": 75,
    "bloodType": "O+",
    "martialArts": ["JUDO"],
    "beltRank": "BLUE",
    "emergencyContact": "Jane Doe",
    "emergencyPhone": "+1-613-555-0100",
    "clubId": "club-id-123",
    "coachId": "coach-id-456"
  }
}
```

### 4. Update Coach Profile

```bash
PUT /api/v1/users/user-id-123/profile
Content-Type: application/json

{
  "role": "COACH",
  "data": {
    "bio": "Expert coach with 15 years experience",
    "yearsExperience": 15,
    "specializations": ["JUDO"],
    "certifications": "International certification",
    "beltRank": "BLACK",
    "bankAccountNumber": "1234567890",
    "bankCode": "BANK001",
    "taxId": "TAX123456",
    "clubId": "club-id-123"
  }
}
```

### 5. Update Referee Profile

```bash
PUT /api/v1/users/user-id-123/profile
Content-Type: application/json

{
  "role": "REFEREE",
  "data": {
    "licenseNumber": "REF-001",
    "martialArts": ["JUDO"],
    "yearsExperience": 10,
    "certifications": "International certification",
    "level": "NATIONAL",
    "assignedRegion": "Ontario",
    "country": "Canada",
    "bankAccountNumber": "1234567890",
    "bankCode": "BANK001",
    "taxId": "TAX123456"
  }
}
```

### 6. Get All Coaches

```bash
GET /api/v1/users/role/COACH?limit=20&skip=0
```

### 7. Change User Role (Admin)

```bash
PATCH /api/v1/users/user-id-123/role
Content-Type: application/json

{
  "role": "REFEREE"
}
```

### 8. Ban/Suspend User (Admin)

```bash
PATCH /api/v1/users/user-id-123/status
Content-Type: application/json

{
  "isActive": false,
  "reason": "Violation of community guidelines"
}
```

### 9. Verify User (Admin)

```bash
PATCH /api/v1/users/user-id-123/verify
```

### 10. Search Users (Admin)

```bash
POST /api/v1/users/search?email=john&role=COACH&isActive=true&limit=20
```

---

## 🏗️ File Structure

```
users/
├── README.md                    # This file
├── users.module.ts              # Module declaration
├── users.controller.ts          # API endpoints (18 endpoints)
├── users.service.ts             # Business logic (17 methods)
└── dto/
    ├── user-query.dto.ts        # Query/filter DTO
    ├── update-user.dto.ts       # Update user DTO
    ├── update-profile.dto.ts    # Update profile DTO
    ├── change-role.dto.ts       # Change role DTO
    ├── user-status.dto.ts       # Status DTO
    └── user-response.dto.ts     # Response DTOs
```

---

## 📊 Data Models

### User Base Model
```typescript
{
  id: string                    // UUID
  email: string                 // Unique
  username: string              // Unique
  firstName?: string
  lastName?: string
  phoneNumber?: string
  profileImage?: string
  role: Role                    // 6 roles supported
  isActive: boolean             // Default: true
  isVerified: boolean           // Default: false
  createdAt: DateTime
  updatedAt: DateTime
}
```

### Competitor Profile
```typescript
{
  id: string
  userId: string                // Unique
  gender: GenderType            // MALE, FEMALE, OTHER (Required)
  dateOfBirth?: Date
  height?: number
  weight?: number
  bloodType?: string
  martialArts: MartialArt[]     // JUDO, KARATE, TAEKWONDO
  beltRank?: BeltRank           // WHITE, YELLOW, ORANGE, GREEN, BLUE, BROWN, BLACK
  skillLevel?: string
  achievements?: string
  registrationNumber: string    // Unique
  status: CompetitorStatus      // ACTIVE, INACTIVE, BANNED, SUSPENDED
  isIndependent: boolean
  clubId?: string
  coachId?: string
  profileComplete: boolean
}
```

### Coach Profile
```typescript
{
  id: string
  userId: string                // Unique
  bio?: string
  yearsExperience: number
  specializations: MartialArt[]
  certifications?: string
  beltRank?: BeltRank
  bankAccountNumber?: string
  bankCode?: string
  taxId?: string
  clubId?: string
  profileComplete: boolean
}
```

### Referee Profile
```typescript
{
  id: string
  userId: string                // Unique
  licenseNumber: string         // Unique, Required
  martialArts: MartialArt[]     // Required
  yearsExperience: number
  certifications?: string
  level: RefereeLevel           // REGIONAL, NATIONAL, INTERNATIONAL
  assignedRegion?: string
  country?: string
  bankAccountNumber?: string
  bankCode?: string
  taxId?: string
  profileComplete: boolean
}
```

---

## 🔐 Authentication & Authorization

All endpoints require JWT authentication via Bearer token:

```bash
Authorization: Bearer <your_access_token>
```

### Role-Based Access:

| Endpoint | Public | User | SUPERADMIN |
|----------|--------|------|-----------|
| GET /users | ❌ | ❌ | ✅ |
| GET /users/:id | ❌ | ✅ | ✅ |
| PUT /users/:id | ❌ | ✅ | ✅ |
| PUT /users/:id/profile | ❌ | ✅ | ✅ |
| DELETE /users/:id | ❌ | ❌ | ✅ |
| PATCH /users/:id/status | ❌ | ❌ | ✅ |
| PATCH /users/:id/role | ❌ | ❌ | ✅ |
| PATCH /users/:id/verify | ❌ | ❌ | ✅ |

---

## ✅ Validation Rules

### User Info
- `firstName` & `lastName`: Optional strings
- `phoneNumber`: Optional string format
- `profileImage`: Optional URL string

### Competitor Profile
- `gender`: **Required**, enum (MALE, FEMALE, OTHER)
- `martialArts`: Optional array of martial arts
- `beltRank`: Optional belt rank
- `registrationNumber`: Unique identifier

### Coach Profile
- `specializations`: Array of martial arts
- `yearsExperience`: Number ≥ 0
- `beltRank`: Optional belt rank

### Referee Profile
- `licenseNumber`: **Required** and **Unique**
- `martialArts`: **Required** array
- `level`: **Required** (REGIONAL, NATIONAL, INTERNATIONAL)

---

## 🚀 Features

✅ All 6 roles supported in unified module
✅ Advanced filtering (role, status, verification, country)
✅ Full-text search (email, username, firstName, lastName)
✅ Pagination with hasMore indicator
✅ Sorting by multiple fields
✅ Role-specific profile management
✅ Soft deletes (users deactivated, not removed)
✅ Admin user status control
✅ Admin role assignment
✅ User verification system
✅ Automatic validation on all inputs
✅ Full TypeScript type safety
✅ Complete Swagger documentation

---

## 🔍 Common Queries

### Get Active Coaches
```bash
GET /api/v1/users/role/COACH?skip=0&limit=20
```

### Search for User by Email
```bash
GET /api/v1/users?search=john@example.com&limit=10
```

### Get Unverified Users
```bash
GET /api/v1/users?isVerified=false&limit=50
```

### Get Banned Competitors
```bash
GET /api/v1/users?role=COMPETITOR&isActive=false&limit=20
```

---

## 📝 Integration with Auth Module

1. **User Registration** (Auth Module)
   ```
   POST /api/v1/auth/register
   → Creates user with initial role
   ```

2. **Profile Setup** (Users Module)
   ```
   PUT /api/v1/users/:id/profile
   → Stores role-specific data
   ```

3. **Admin Role Change** (Users Module)
   ```
   PATCH /api/v1/users/:id/role
   → Changes user's role
   ```

---

## 🧪 Testing in Postman

1. **Get Access Token**
   - Register/Login via Auth Module
   - Copy `accessToken` from response

2. **Set Authorization**
   - Headers → Authorization
   - Type: Bearer Token
   - Token: `<your_access_token>`

3. **Test Endpoints**
   - Start with GET /api/v1/users/:id
   - Progress to PUT /api/v1/users/:id/profile
   - Test admin endpoints if you're SUPERADMIN

---

## 🐛 Error Handling

Common error responses:

| Status | Error | Solution |
|--------|-------|----------|
| 400 | Invalid request body | Check DTO validation rules |
| 401 | Unauthorized | Add valid JWT token |
| 403 | Forbidden | You don't have permission |
| 404 | User not found | Check user ID |
| 409 | Conflict | Duplicate license/registration number |

---

## 📚 For More Details

See the complete documentation: `docs/USERS_MODULE.md`

---

## 🤝 Contributing

When adding new endpoints:
1. Create/update DTOs with validation
2. Add service method
3. Add controller endpoint
4. Update documentation
5. Test with Postman

---

**Last Updated:** October 25, 2024
**Status:** ✅ Production Ready
