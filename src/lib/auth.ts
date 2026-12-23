import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing from frontend .env.local");
}

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is missing");
}

const mongoClient = new MongoClient(mongoUri);
const db = mongoClient.db(process.env.DATABASE_NAME || "reloop");

export const auth = betterAuth({
  appName: "ReLoop",

  baseURL: process.env.BETTER_AUTH_URL,

  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db),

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
