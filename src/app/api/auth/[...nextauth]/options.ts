import { signInSchema } from "@/schemas/signInSchema";
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "credentials",
      credentials: {
        identifier: { label: "Email or username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = signInSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const { identifier, password } = parsed.data;
        try {
          await dbConnect();
          const user = await UserModel.findOne(
            identifier.includes("@")
              ? { email: identifier }
              : { username: identifier },
          );
          if (!user || !(await bcrypt.compare(password, user.password)))
            return null;
          return {
            id: String(user._id),
            username: user.username,
            email: user.email,
            isVerified: user.isVerified,
          };
        } catch {
          throw new Error("ServiceUnavailable");
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      return user.isVerified === true;
    },
    async jwt({ token, user }) {
      if (user) {
        token._id = user.id;
        token.username = user.username;
        token.isVerified = user.isVerified;
      }
      return token;
    },
    async session({ session, token }) {
      session.user._id = token._id ?? "";
      session.user.username = token.username;
      session.user.isVerified = token.isVerified;
      return session;
    },
  },
  pages: {
    signIn: "/sign-in",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
