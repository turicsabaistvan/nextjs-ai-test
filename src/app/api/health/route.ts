export const dynamic = "force-dynamic";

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
