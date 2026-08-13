import "./lib/error-capture";

import handler from "@tanstack/react-start/server-entry";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

const serverEntry = ((handler as unknown as { default?: ServerEntry }).default ?? handler) as ServerEntry;

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;

  const body = await response.clone().text().catch(() => "");
  console.error(consumeLastCapturedError() ?? new Error(`SSR 500 error intercepted: ${body}`));
  return new Response(renderErrorPage(), {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; error?: unknown; message?: unknown; status?: unknown };
    return payload.unhandled === true || payload.error === true || payload.status === 500;
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const headers = new Headers(request.headers);
      if (!headers.get("accept")) {
        headers.set("accept", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8");
      }
      const req = new Request(request, { headers });
      const response = await serverEntry.fetch(req, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error("Catastrophic SSR error:", error);
      return new Response(renderErrorPage(), {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

