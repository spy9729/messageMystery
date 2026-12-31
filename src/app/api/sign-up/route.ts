import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { fail, handle } from "@/lib/api";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { signUpSchema } from "@/schemas/signUpSchema";
import { sendVerificationEmail } from "@/lib/sendVerificationEmail";
export function POST(req: Request) {
  return handle(async () => {
    const parsed = signUpSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(parsed.error.issues[0].message);
    const { username, email, password } = parsed.data;
    await dbConnect();
    const verifyCode = String(randomInt(100000, 1000000));
    // A retry can only update a pending registration for the same address.
    // Unique indexes reject verified accounts and names owned by other addresses.
    await UserModel.updateOne(
      { email, isVerified: false },
      {
        $set: {
          username,
          password: await bcrypt.hash(password, 10),
          verifyCode,
          verifyCodeExpiry: new Date(Date.now() + 3600000),
        },
      },
      { upsert: true, runValidators: true },
    );
    const sent = await sendVerificationEmail(email, username, verifyCode);
    if (!sent.success)
      return fail("Email delivery failed. Retry signup for a new code.", 502);
    return Response.json(
      { success: true, message: "Check your email for a verification code." },
      { status: 201 },
    );
  });
}
