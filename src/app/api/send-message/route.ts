import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { Message } from "@/models/User.model";

export async function POST(request: Request) {
  await dbConnect();

  const { username, content } = await request.json();

  try {
    const user = await UserModel.findOne({ username });

    if (!user) {
      return Response.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    // is User accepting the messaages
    if (!user.isAcceptingMsg) {
      return Response.json(
        { success: false, message: "User is not accepting messages" },
        { status: 403 },
      );
    }

    const newMsg = { content, createdAt: new Date() };
    user.messages.push(newMsg as Message);
    await user.save();

    return Response.json(
      { success: true, message: "Meassgae sent successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error(error);
    return Response.json({ success: false, message: "" }, { status: 500 });
  }
}
