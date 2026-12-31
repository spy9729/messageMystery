export function fail(message: string, status = 400) {
  return Response.json({ success: false, message }, { status });
}
export async function handle(action: () => Promise<Response>) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof Object && "code" in error && error.code === 11000)
      return fail("Username or email already registered", 409);
    return fail("Service unavailable. Please try again.", 503);
  }
}
