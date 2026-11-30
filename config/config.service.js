import { config } from "dotenv";
import { resolve } from "node:path";

const NODE_ENV = process.env.NODE_ENV;

const env_paths = {
    development: ".env.development",
    production: ".env.production"
};

config({ path: resolve(`config/${env_paths[NODE_ENV]}`) });

export const PORT = process.env.PORT;
export const DB_URI = process.env.DB_URI;
export const DB_URI_ONLINE = process.env.DB_URI_ONLINE;
export const SALT_ROUNDS = process.env.SALT_ROUNDS;
export const SECRETKEY = process.env.SECRETKEY;
export const REFRESH_SECRETKEY = process.env.REFRESH_SECRETKEY;
export const PREFIX = process.env.PREFIX;
export const REDIS_URL = process.env.REDIS_URL;
export const EMAIL = process.env.EMAIL;
export const PASSWORD = process.env.PASSWORD;
export const ACCESS_EXPIRES_IN = process.env.ACCESS_EXPIRES_IN;
export const REFRESH_EXPIRES_IN = process.env.REFRESH_EXPIRES_IN;
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
export const WHITE_LIST = process.env.WHITE_LIST?.split(",") || [];

// export const PORT = process.env.PORT