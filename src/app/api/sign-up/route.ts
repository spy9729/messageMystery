import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { signUpSchema } from "@/schemas/signUpSchema";
import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/lib/sendVerificationEmail";

export async function POST(request: Request) {
  try {
    const input = signUpSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!input.success)
      return Response.json(
        { success: false, message: input.error.issues[0].message },
        { status: 400 },
      );
    const { username, email, password } = input.data;
    await dbConnect();

    const existingUserVerifiedByUsername = await UserModel.findOne({
      username,
      isVerified: true,
    });

    if (existingUserVerifiedByUsername) {
      return Response.json(
        { success: false, message: "Username is already taken" },
        { status: 409 },
      );
    }

    const existingUserByEmail = await UserModel.findOne({ email });

    const verifyCode = String(randomInt(100000, 1000000));

    if (existingUserByEmail) {
      if (existingUserByEmail.isVerified) {
        return Response.json(
          {
            success: false,
            message: "User already exists with this email",
          },
          { status: 409 },
        );
      } else {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await UserModel.updateOne(
          { _id: existingUserByEmail._id, isVerified: false },
          {
            username,
            password: hashedPassword,
            verifyCode,
            verifyCodeExpiry: new Date(Date.now() + 3600000),
          },
        );
        if (!result.matchedCount)
          return Response.json(
            { success: false, message: "Account already verified" },
            { status: 409 },
          );
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      const expiryDate = new Date();
      expiryDate.setHours(expiryDate.getHours() + 1);

      const newUser = new UserModel({
        username,
        email,
        password: hashedPassword,
        verifyCode,
        verifyCodeExpiry: expiryDate,
        isVerified: false,
        isAcceptingMsg: true,
        messages: [],
      });

      await newUser.save();
    }
    // send verification email
    const emailResponse = await sendVerificationEmail(
      email,
      username,
      verifyCode,
    );

    if (!emailResponse.success) {
      return Response.json(
        {
          success: false,
          message: emailResponse.message,
        },
        { status: 502 },
      );
    }
    return Response.json(
      {
        success: true,
        message: "Account created. Please verify your email.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Object && "code" in error && error.code === 11000)
      return Response.json(
        { success: false, message: "Username or email already registered" },
        { status: 409 },
      );
    return Response.json(
      {
        success: false,
        message: "Error registering user",
      },
      {
        status: 500,
      },
    );
  }
}
