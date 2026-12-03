import { validateContactPayload } from "@/lib/contact";
import { insertContactSubmission } from "@/lib/db";

// Static export cannot ship an on-demand POST endpoint. `force-static` keeps
// `npm run build` (output: "export") working; the handler still runs under
// `next dev` and the standalone Docker server, where requests are dynamic.
export const dynamic = "force-static";

function fail(error: string): Response {
  return Response.json(
    { success: false, error },
    {
      status: 400,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

/**
 * Persist a contact form submission. Input is validated before it reaches
 * SQLite, where it is stored using a parameterized query.
 */
export async function POST(request: Request): Promise<Response> {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return fail("A kérés törzse érvényes JSON kell legyen.");
  }

  const validation = validateContactPayload(payload);

  if (!validation.ok) {
    return fail(validation.error);
  }

  try {
    insertContactSubmission(validation.value);
  } catch {
    return Response.json(
      { success: false, error: "Az üzenet mentése nem sikerült." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return Response.json(
    { success: true },
    {
      status: 201,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
