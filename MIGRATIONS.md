# Database Migration Guide

This document explains how to manage database migrations in this Matchmat backend project.

## What are Migrations?

Migrations are version-controlled SQL files that track all changes to your database schema. They allow you to:
- Track schema changes over time
- Collaborate with team members (everyone knows what changed)
- Deploy changes to different environments (dev, staging, production)
- Rollback changes if needed
- Maintain a clear audit trail

## Migration Workflow

### 1. **After Making Schema Changes to `prisma/schema.prisma`**

Never directly modify the database. Always:

```bash
# Create a new migration based on schema changes
npx prisma migrate dev --name describe_your_changes
```

**Examples:**
```bash
# Adding a new field
npx prisma migrate dev --name add_phone_field_to_users

# Creating a new model
npx prisma migrate dev --name create_orders_table

# Adding indexes
npx prisma migrate dev --name add_database_indexes

# Renaming fields
npx prisma migrate dev --name rename_firstName_to_first_name
```

### 2. **What This Does**

The command:
1. ✅ Compares your schema.prisma with the current database
2. ✅ Generates a migration SQL file in `prisma/migrations/[timestamp]_[name]/`
3. ✅ Applies the migration to your local database
4. ✅ Creates a `_prisma_migrations` table to track applied migrations
5. ✅ Updates `prisma/migrations/migration_lock.toml`

### 3. **Migration File Structure**

```
prisma/migrations/
├── init/                          # Initial schema setup
│   └── migration.sql              # Create all tables, enums, indexes, foreign keys
├── 20250930_123456_add_indexes/   # Feature branch: added performance indexes
│   └── migration.sql              # SQL to create those indexes
├── 20250930_234567_rename_fields/ # Feature branch: renamed fields
│   └── migration.sql              # SQL to rename columns
└── migration_lock.toml             # Database metadata (don't modify manually)
```

### 4. **Commit Migrations to Git**

Always commit migration files to version control:

```bash
# Stage migration files
git add prisma/migrations/ prisma/schema.prisma

# Commit with clear message
git commit -m "Add database indexes for better query performance"
```

### 5. **Deploy to Production/Staging**

When deploying to another environment:

```bash
# SSH into production server or CI/CD pipeline
cd /path/to/matchmat-be

# Pull latest code (including migrations)
git pull origin main

# Install dependencies
npm install

# Apply any pending migrations
npx prisma migrate deploy

# If everything succeeded
echo "Migration successful!"
```

## Current Migrations

### `init/` (Initial Setup)
- **Created:** October 25, 2025
- **Description:** Initial database schema with all 8 tables and enums
- **Changes:**
  - Enums: Role, MartialArt, GenderType, BeltRank, CompetitorStatus, RefereeLevel
  - Tables: users, refresh_tokens, clubs, club_members, facilities, coach_profiles, referee_profiles, head_referee_profiles, competitor_profiles
  - Indexes: Comprehensive indexes on all filterable and searchable fields
  - Foreign Keys: All relationships with CASCADE delete policies

## Common Migration Tasks

### View Migration History

```bash
# See all migrations that have been applied
cat prisma/migrations/migration_lock.toml

# Or check the database for applied migrations
psql $DATABASE_URL -c "SELECT * FROM _prisma_migrations;"
```

### Reset Database (Development Only!)

⚠️ **WARNING:** This deletes all data!

```bash
# Only use in development
npx prisma migrate reset

# Or with --force flag (no confirmation)
npx prisma migrate reset --force
```

### Resolve Migration Conflicts

If you and a teammate both created migrations:

1. **Rename your migration** to have a later timestamp
2. **Adjust the SQL** if there are conflicts
3. **Test locally:** `npx prisma migrate dev`
4. **Commit and push**

### Inspect Generated SQL

Before applying:

```bash
# See what will be executed
cat prisma/migrations/[migration-name]/migration.sql
```

## Best Practices

✅ **DO:**
- Create a migration after EVERY schema change
- Use descriptive migration names: `add_email_to_users`, not `update_schema`
- Commit migrations to git alongside code changes
- Test migrations locally before pushing to main branch
- Keep migrations small and focused (one feature per migration)

❌ **DON'T:**
- Manually edit `migration.sql` files (errors happen)
- Apply schema changes directly to production database
- Skip migrations or apply them manually
- Combine multiple unrelated schema changes in one migration
- Delete migration files (even old ones)

## Emergency: Fixing Bad Migrations

If a migration has errors:

```bash
# 1. Don't apply it yet:
# (development) npx prisma migrate dev --name fix_issue

# 2. Delete the bad migration folder
# (development) rm -rf prisma/migrations/bad_migration_name

# 3. Create a corrected version
# (development) npx prisma migrate dev --name corrected_name

# 4. Verify it worked locally
# (development) npx prisma studio

# 5. Commit the fix
git add prisma/migrations/ && git commit -m "Fix: corrected migration name"
```

## For Team Collaboration

### Before Starting New Work

```bash
# Always pull latest migrations
git pull origin main

# Apply any new migrations to your local database
npx prisma migrate deploy
```

### When Merging Code

1. Check if the PR includes migration files
2. If yes, apply them to your local database
3. Test the changes with your local database
4. Approve and merge

## Understanding Migration Lock

The `migration_lock.toml` file:
- Tracks which database provider you're using (PostgreSQL)
- Prevents accidental mixing of different database types
- Should be committed to git
- Do NOT manually edit

```toml
# Generated by Prisma. DO NOT EDIT.
[[clientEngineBinaryTargets]]
fromEnvVar = null
kind = "rhel-openssl-1.0.x"
version = "5.8.0"

[migrationEngine]
binaryTargetTriple = "x86_64-unknown-linux-gnu"
version = "5.8.0"

[queryEngine]
binaryTargetTriple = "x86_64-unknown-linux-gnu"
version = "5.8.0"

[schemaEngine]
binaryTargetTriple = "x86_64-unknown-linux-gnu"
version = "5.8.0"
```

## Useful Commands Reference

```bash
# Create and apply a new migration
npx prisma migrate dev --name migration_name

# Apply pending migrations (production safe)
npx prisma migrate deploy

# Create migration without applying (for review)
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma

# View migration status
npx prisma migrate status

# Resolve migration conflicts
npx prisma migrate resolve --applied [migration_name]

# Validate schema
npx prisma validate

# Generate Prisma client
npx prisma generate
```

## Questions?

For more info: https://www.prisma.io/docs/concepts/components/prisma-migrate

---

**Version:** 1.0
**Last Updated:** October 25, 2025
**Status:** Production Ready
