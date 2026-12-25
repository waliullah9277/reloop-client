import "server-only";

import { setServers } from "node:dns";

import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

/* -----------------------------------------------
   CUSTOM DNS CONFIGURATION
------------------------------------------------ */

const globalForDns = globalThis as typeof globalThis & {
  __reloopDnsConfigured?: boolean;
};

if (!globalForDns.__reloopDnsConfigured) {
  setServers(["8.8.8.8", "8.8.4.4", "1.1.1.1", "1.0.0.1"]);

  globalForDns.__reloopDnsConfigured = true;
}

/* -----------------------------------------------
   ENVIRONMENT VALIDATION
------------------------------------------------ */

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing from environment variables.");
}

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is missing.");
}

/* -----------------------------------------------
   MONGODB CONNECTION MANAGEMENT
------------------------------------------------ */

const globalForMongo = globalThis as typeof globalThis & {
  reloopMongoClient?: MongoClient;
};

const mongoClientOptions = {
  maxPoolSize: 5,
  minPoolSize: 0,
  maxConnecting: 2,
  maxIdleTimeMS: 60_000,

  serverSelectionTimeoutMS: 15_000,
  connectTimeoutMS: 10_000,

  retryReads: true,
  retryWrites: true,
};

const mongoClient =
  globalForMongo.reloopMongoClient ??
  new MongoClient(mongoUri, mongoClientOptions);

globalForMongo.reloopMongoClient = mongoClient;

const db = mongoClient.db(process.env.DATABASE_NAME || "reloop");

/* -----------------------------------------------
   BETTER AUTH CONFIGURATION
------------------------------------------------ */

export const auth = betterAuth({
  appName: "ReLoop",

  baseURL: process.env.BETTER_AUTH_URL,

  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, {
    client: mongoClient,
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  user: {
    modelName: "users",

    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
        input: false,
      },

      accountType: {
        type: ["BUYER", "SELLER"],
        required: false,
        defaultValue: "BUYER",
        input: true,
      },

      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "NOT_APPLICABLE",
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const accountType =
            user.accountType === "SELLER" ? "SELLER" : "BUYER";

          return {
            data: {
              ...user,
              role: accountType === "SELLER" ? "SELLER" : "USER",

              sellerStatus:
                accountType === "SELLER" ? "PENDING" : "NOT_APPLICABLE",
            },
          };
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          email: user.email,
          role: user.role,
          sellerStatus: user.sellerStatus,
        }),
      },
    }),
  ],
});
