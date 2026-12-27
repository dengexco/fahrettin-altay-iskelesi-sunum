import type { NextRequest } from "next/server";
import flow from "@/data/flow.json";
import type { Role } from "@/live/types";
import { isTeacher, isTeam } from "@/server/auth";
import { join } from "@/server/live";

const PING_MS = 10_000;

/** Sunucudan ekranlara tek yönlü canlı akış (Server-Sent Events). */
export async function GET(req: NextRequest) {
  const role = req.nextUrl.searchParams.get("role") as Role | null;
  const person = req.nextUrl.searchParams.get("person") ?? undefined;
  if (role !== "stage" && role !== "speaker" && role !== "teacher") return new Response("Geçersiz rol", { status: 400 });
  if (role === "speaker" && !flow.people.some((p) => p.id === person)) return new Response("Geçersiz konuşmacı", { status: 400 });
  if (role === "teacher" ? !isTeacher(req.cookies) : !isTeam(req.cookies)) return new Response("Giriş gerekli", { status: 401 });

  const enc = new TextEncoder();
  let stop = () => {};
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const write = (s: string) => {
        if (!open) return;
        try {
          controller.enqueue(enc.encode(s));
        } catch {
          stop();
        }
      };
      write("retry: 1500\n\n");
      const leave = join({ role, person, send: (data) => write(`data: ${data}\n\n`) });
      const ping = setInterval(() => write("event: ping\ndata: 1\n\n"), PING_MS);
      stop = () => {
        if (!open) return;
        open = false;
        clearInterval(ping);
        leave();
        try {
          controller.close();
        } catch {
          // zaten kapanmış
        }
      };
      if (req.signal.aborted) stop();
      else req.signal.addEventListener("abort", stop);
    },
    cancel: () => stop(),
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
