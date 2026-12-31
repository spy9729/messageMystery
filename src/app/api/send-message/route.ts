import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { fail, handle } from "@/lib/api";
import { messageSchema } from "@/schemas/messageSchema";
import { usernameValidation } from "@/schemas/signUpSchema";
const schema = messageSchema.extend({ username: usernameValidation });
export function POST(req: Request) {
  return handle(async () => {
    const input = schema.safeParse(await req.json().catch(() => null));
    if (!input.success) return fail(input.error.issues[0].message);
    const { username, content } = input.data;
    await dbConnect();
    const recipient = { username, isVerified: true };
    const result = await UserModel.updateOne(
      { ...recipient, isAcceptingMsg: true },
      { $push: { messages: { content, createdAt: new Date() } } },
    );
    if (!result.modifiedCount)
      return (await UserModel.exists(recipient))
        ? fail("This user is not accepting messages right now.", 403)
        : fail("Recipient not found", 404);
    return Response.json({ success: true, message: "Message sent" });
  });
}
