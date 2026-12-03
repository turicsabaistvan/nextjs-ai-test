import { validateContactPayload } from "@/lib/contact";
import { insertContactSubmission } from "@/lib/db";

export const dynamic = "force-dynamic";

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
