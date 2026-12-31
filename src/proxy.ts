import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
export async function proxy(req: NextRequest) {
  const token = await getToken({ req });
  const dashboard = req.nextUrl.pathname.startsWith("/dashboard");
  if (dashboard && !token?._id)
    return NextResponse.redirect(new URL("/sign-in", req.url));
  if (!dashboard && token?._id)
    return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}
export const config = {
  matcher: ["/", "/sign-in", "/sign-up", "/verify/:path*", "/dashboard/:path*"],
};
