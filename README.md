# Repro: kysely `onConflict().doUpdateSet()` fails when a property's column name differs from its name

The `Candidate` entity has an `updatedAt` property with an `onUpdate` hook, mapped to the column `updated_at`.

Running a kysely upsert via `em.getKysely({ columnNamingStrategy: 'column', processOnUpdateHooks: true })` with `.onConflict(oc => oc.column('name').doUpdateSet({ ... }))` produces SQL that references a column named `updatedAt`, which does not exist.

## Run

```
npm install
npm test
```

## Expected

The upsert updates the existing row and the test passes (`row.value === 2`).

## Actual

The upsert throws:

```
SqliteError: no such column: updatedAt
```
