// Neon DB client setup
// 1) Paste your Neon connection string below
// 2) Run schema.sql in Neon SQL editor

const NEON_CONNECTION_STRING = "postgresql://neondb_owner:npg_TzYDUeVP6K2H@ep-little-glade-ab1eqk5e-pooler.eu-west-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require"; // e.g. postgres://user:pass@ep-xxx.region.neon.tech/dbname?sslmode=require

import { neon } from "https://esm.sh/@neondatabase/serverless@1";

export const NEON_CONFIGURED =
  NEON_CONNECTION_STRING &&
  NEON_CONNECTION_STRING.startsWith("postgres://") &&
  !NEON_CONNECTION_STRING.includes("YOUR_");

export const neonDb = NEON_CONFIGURED ? neon(NEON_CONNECTION_STRING) : null;