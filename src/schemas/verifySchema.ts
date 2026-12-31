import { z } from "zod";

export const verifySchema = z.object({
  code: z.string().regex(/^[0-9]{6}$/, "Enter six digits"),
});
