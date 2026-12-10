import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(process.cwd(), '../.env') });

import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.js';
import contractJson from './contract.json';

const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  binding: { kind: 'url', url: process.env.DATABASE_URL! },
});