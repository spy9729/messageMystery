import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { User } from "next-auth";

export async function POST(request: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;

  if (!session || !user) {
    return Response.json(
      { success: false, message: "Not autheticated" },
      { status: 401 },
    );
  }

  const userId = user._id;
  const { acceptMessages } = await request.json();

  try {
    const updatedUser = await UserModel.findByIdAndUpdate(
      userId,
      {
        isAcceptingMsg: acceptMessages,
      },
      { new: true },
    );

    if (!updatedUser) {
      return Response.json(
        { success: false, message: "Error toggling accept-messages" },
        { status: 401 },
      );
    }
    return Response.json(
      {
        success: true,
        message: "Message acceptance status updated succesfully",
        updatedUser,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error toggling accept-messages", error);
    return Response.json(
      { success: false, message: "Error toggling accept-messages" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;

  if (!session || !user) {
    return Response.json(
      { success: false, message: "Not autheticated" },
      { status: 401 },
    );
  }

  const userId = user._id;
  try {
    const foundUser = await UserModel.findById(userId);

    if (!foundUser) {
      return Response.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    return Response.json(
      { success: true, isAcceptingMsg: foundUser.isAcceptingMsg },
      { status: 404 },
    );
  } catch (error) {
    console.error("Error getting user message acceptance status", error);
    return Response.json(
      {
        success: false,
        message: "Error getting user message acceptance status",
      },
      { status: 500 },
    );
  }
}
