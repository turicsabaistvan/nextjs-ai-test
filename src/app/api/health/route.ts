// Required for `output: "export"`: statically exported route handlers must opt
// into `force-static`. The JSON payload is generated during the build.
export const dynamic = "force-static";

/**
 * Liveness probe consumed by the homepage status overview and infrastructure.
 */
export function GET(): Response {
  return Response.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
