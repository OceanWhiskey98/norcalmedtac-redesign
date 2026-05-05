import { convexAuth } from "@convex-dev/auth/server";
import Google from "@auth/core/providers/google";

function getAllowedAdminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAIL_ALLOWLIST ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

function isAllowedAdminEmail(email: string | undefined): boolean {
  return Boolean(
    email && getAllowedAdminEmails().has(email.trim().toLowerCase()),
  );
}

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Google],
  callbacks: {
    async beforeSessionCreation(ctx, { userId }) {
      const user = await ctx.db.get(userId);

      if (!isAllowedAdminEmail(user?.email)) {
        throw new Error("This email is not authorized for admin access.");
      }
    },
  },
  jwt: {
    customClaims: async (ctx, { userId }) => {
      const user = await ctx.db.get(userId);
      const email = user?.email?.trim().toLowerCase();

      return {
        email,
      };
    },
  },
});
