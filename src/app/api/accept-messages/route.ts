import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { fail, handle } from "@/lib/api";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import { acceptMessageSchema } from "@/schemas/acceptMessageSchema";
function settings(req?: Request) {
  return handle(async () => {
    const _id = (await getServerSession(authOptions))?.user?._id;
    if (!_id) return fail("Sign in required", 401);
    let value: boolean | undefined;
    if (req) {
      const input = acceptMessageSchema.safeParse(
        await req.json().catch(() => null),
      );
      if (!input.success)
        return fail("Expected a boolean acceptMessages value");
      value = input.data.acceptMessages;
    }
    await dbConnect();
    const user =
      value === undefined
        ? await UserModel.findById(_id, "isAcceptingMsg")
        : await UserModel.findByIdAndUpdate(
            _id,
            { isAcceptingMsg: value },
            { returnDocument: "after", projection: { isAcceptingMsg: 1 } },
          );
    if (!user) return fail("Account not found", 404);
    return Response.json({
      success: true,
      isAcceptingMessages: user.isAcceptingMsg,
      message: value === undefined ? "Settings loaded" : "Settings saved",
    });
  });
}
export function GET() {
  return settings();
}
export function POST(req: Request) {
  return settings(req);
}
