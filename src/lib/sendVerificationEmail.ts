import { getResend } from "./resend";
import VerificationEmail from "../../emails/VerificationEmail";
import { ApiResponse } from "@/types/ApiResponse";

export async function sendVerificationEmail(
  email: string,
  username: string,
  verifycode: string,
): Promise<ApiResponse> {
  try {
    const { error } = await getResend().emails.send({
      from: process.env.RESEND_FROM || "onboarding@resend.dev",
      to: email,
      subject: "Verification code for Mystery Message",
      react: VerificationEmail({ username, otp: verifycode }),
    });
    if (error) throw error;
    return { success: true, message: "Verification email sent successfully" };
  } catch {
    return { success: false, message: "Failed to send verification email" };
  }
}
