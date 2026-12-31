import { z } from "zod";

export const usernameValidation = z
  .string()
  .min(2, "Username must be at least 2 characters")
  .max(20, "Must be no more than 20 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain a-z, 0-9, _");

export const signUpSchema = z.object({
  username: usernameValidation,
  email: z.string().trim().email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" })
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      "Password must fit in 72 bytes",
    ),
});
