import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { fail, handle } from "@/lib/api";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
export function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const _id = (await getServerSession(authOptions))?.user?._id;
    if (!_id) return fail("Sign in required", 401);
    const { id } = await params;
    if (!/^[a-f0-9]{24}$/i.test(id)) return fail("Invalid message ID");
    await dbConnect();
    const result = await UserModel.updateOne(
      { _id, "messages._id": id },
      { $pull: { messages: { _id: id } } },
    );
    if (!result.modifiedCount) return fail("Message not found", 404);
    return Response.json({ success: true, message: "Message deleted" });
  });
}
