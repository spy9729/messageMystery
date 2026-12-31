import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { fail, handle } from "@/lib/api";
import { usernameValidation } from "@/schemas/signUpSchema";
export function GET(req: Request) {
  return handle(async () => {
    const name = usernameValidation.safeParse(
      new URL(req.url).searchParams.get("username"),
    );
    if (!name.success) return fail(name.error.issues[0].message);
    await dbConnect();
    const user = await UserModel.findOne({ username: name.data }, "isVerified");
    if (user)
      return fail(
        user.isVerified
          ? "Username already taken"
          : "Pending verification. Retry with the same email or choose another name.",
        409,
      );
    return Response.json({ success: true, message: "Username is available!" });
  });
}
