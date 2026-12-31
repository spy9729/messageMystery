import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { z } from "zod";
import { usernameValidation } from "@/schemas/signUpSchema";

const UsernameQuerySchema = z.object({
  username: usernameValidation,
});

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const queryParam = {
      username: searchParams.get("username"),
    };

    // validate with zod
    const result = UsernameQuerySchema.safeParse(queryParam);

    if (!result.success) {
      const usernameErrors = result.error.format().username?._errors || [];
      return Response.json(
        {
          success: false,
          message:
            usernameErrors.length > 0
              ? usernameErrors.join(", ")
              : "Invalid query parameters",
        },
        { status: 400 },
      );
    }

    const { username } = result.data;

    const existingUser = await UserModel.findOne(
      {
        username,
      },
      "isVerified",
    );
    if (existingUser) {
      return Response.json(
        {
          success: false,
          message: existingUser.isVerified
            ? "Username is already taken!"
            : "Pending verification. Retry with the same email or choose another name.",
        },
        { status: 400 },
      );
    }

    return Response.json(
      {
        success: true,
        message: "Username is available!",
      },
      { status: 200 },
    );
  } catch {
    return Response.json(
      { success: false, message: "Error checking username" },
      { status: 500 },
    );
  }
}
