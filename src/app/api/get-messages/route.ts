import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { fail, handle } from "@/lib/api";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
export function GET() {
  return handle(async () => {
    const _id = (await getServerSession(authOptions))?.user?._id;
    if (!_id) return fail("Sign in required", 401);
    await dbConnect();
    const user = await UserModel.findById(_id, "messages").lean();
    if (!user) return fail("Account not found", 404);
    return Response.json({
      success: true,
      messages: user.messages.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      ),
    });
  });
}
