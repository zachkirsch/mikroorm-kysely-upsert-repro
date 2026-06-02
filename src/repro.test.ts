import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';
import { MikroORM } from '@mikro-orm/sqlite';

@Entity()
class Candidate {

  @PrimaryKey({ type: 'number' })
  id!: number;

  @Property({ type: 'string', unique: true })
  name!: string;

  @Property({ type: 'number' })
  value!: number;

  // default naming strategy maps this to the column `updated_at`
  @Property({ type: 'datetime', onUpdate: () => new Date() })
  updatedAt: Date = new Date();

}

interface DB {
  candidate: {
    id?: number;
    name: string;
    value: number;
    updated_at: Date;
  };
}

let orm: MikroORM;

beforeAll(async () => {
  orm = await MikroORM.init({
    dbName: ':memory:',
    entities: [Candidate],
    debug: ['query', 'query-params'],
    allowGlobalContext: true,
  });
  await orm.schema.refresh();
});

afterAll(async () => {
  await orm.close(true);
});

test('kysely onConflict().doUpdateSet() upsert updates the row', async () => {
  const db = orm.em.getKysely<DB>({
    columnNamingStrategy: 'column',
    processOnUpdateHooks: true,
    convertValues: true,
  });

  await db
    .insertInto('candidate')
    .values({ name: 'x', value: 1, updated_at: new Date() })
    .execute();

  await db
    .insertInto('candidate')
    .values({ name: 'x', value: 1, updated_at: new Date() })
    .onConflict((oc) => oc.column('name').doUpdateSet({ value: 2 }))
    .execute();

  const row = await db
    .selectFrom('candidate')
    .selectAll()
    .executeTakeFirstOrThrow();

  expect(row.value).toBe(2);
});
