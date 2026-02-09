# Prisma Migration Policy

## Migration Strategy: Expand-Contract Pattern

This document outlines our database migration strategy using the expand-contract pattern to ensure zero-downtime deployments.

### Phase 1: Expand (Add new structures)
- Add new tables, columns, indexes without removing old ones
- Make changes backward compatible
- Deploy application with dual-read/write capability

### Phase 2: Contract (Remove old structures)
- Remove deprecated tables, columns, indexes
- Clean up old code paths
- Finalize migration

## Migration Process

### 1. Before creating a migration:
```bash
# Check current schema status
npx prisma migrate status

# Validate the schema
npx prisma validate
```

### 2. Creating a new migration:
```bash
# Create a new migration (expand phase)
npx prisma migrate dev --name "expand-add-new-feature"

# For production deployment
npx prisma migrate deploy
```

### 3. Expand Phase Migration Example:
```prisma
// Before: User model
model User {
  id        String  @id @default(cuid())
  email     String  @unique
  name      String?
}

// Expansion: Add new fields/columns without removing old ones
model User {
  id           String  @id @default(cuid())
  email        String  @unique
  name         String?
  // NEW FIELDS ADDED
  username     String? @unique
  bio          String?
  avatar       String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  // OLD FIELDS KEPT FOR BACKWARD COMPATIBILITY
}
```

### 4. Deployment Steps:
1. Run expand migration on production DB
2. Deploy application with new code that can handle both old and new schema
3. Verify application works correctly
4. Run contract migration to clean up (if needed)

### 5. Rollback Plan:
```bash
# List applied migrations
npx prisma migrate list

# Rollback to specific migration
npx prisma migrate resolve --rolled-back migration_name

# Or reset database (development only)
npx prisma migrate reset
```

### 6. Production Safety:
```bash
# Preview migration without applying
npx prisma migrate diff \
  --from-schema-datamodel prisma/schema.prisma \
  --to-schema-datamodel prisma/schema.prisma \
  --script

# Generate SQL for review
npx prisma migrate diff \
  --from-schema-datamodel prisma/schema.prisma \
  --to-schema-datamodel prisma/schema.prisma \
  --script > migration-preview.sql
```

### 7. Monitoring:
- Monitor application logs during migration
- Check for any failed queries
- Verify data integrity after migration