export function fail(message: string, status = 400) {
  return Response.json({ success: false, message }, { status });
}
export async function handle(action: () => Promise<Response>) {
  try {
    return await action();
  } catch {
    return fail("Service unavailable. Please try again.", 503);
  }
}
