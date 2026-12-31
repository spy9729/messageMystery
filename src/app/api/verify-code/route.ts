import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { fail, handle } from "@/lib/api";
import { verifySchema } from "@/schemas/verifySchema";
import { usernameValidation } from "@/schemas/signUpSchema";
const schema = verifySchema.extend({ username: usernameValidation });
export function POST(req: Request) {
  return handle(async () => {
    const input = schema.safeParse(await req.json().catch(() => null));
    if (!input.success) return fail("Enter a username and six-digit code");
    await dbConnect();
    const result = await UserModel.updateOne(
      {
        username: input.data.username,
        isVerified: false,
        verifyCode: input.data.code,
        verifyCodeExpiry: { $gt: new Date() },
      },
      {
        $set: { isVerified: true },
        $unset: { verifyCode: 1, verifyCodeExpiry: 1 },
      },
    );
    if (!result.modifiedCount)
      return fail("Invalid or expired code. Sign up again to request another.");
    return Response.json({
      success: true,
      message: "Account verified. You can now sign in.",
    });
  });
}
