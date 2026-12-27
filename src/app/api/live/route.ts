import type { NextRequest } from "next/server";
import type { Command } from "@/live/types";
import { isTeacher, isTeam } from "@/server/auth";
import { allow, clientIp } from "@/server/limit";
import { run, snapshot } from "@/server/live";

const fail = (error: string, status: number) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  // Başka sitelerden form gönderimini engeller: JSON gövde ön kontrol gerektirir
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail("JSON bekleniyor", 415);
  if (Number(req.headers.get("content-length") ?? 0) > 8000) return fail("İstek çok büyük", 413);

  let cmd: Command;
  try {
    cmd = (await req.json()) as Command;
  } catch {
    return fail("Geçersiz istek", 400);
  }
  if (cmd?.type === "ask") {
    if (!isTeacher(req.cookies)) return fail("Giriş gerekli", 401);
    if (!allow(`ask:${clientIp(req)}`, 6, 60_000)) return fail("Çok sık soru gönderildi, bir dakika sonra yeniden deneyin", 429);
  } else if (!isTeam(req.cookies)) return fail("Giriş gerekli", 401);

  const error = run(cmd);
  if (error) return fail(error, 400);
  return Response.json(snapshot(), { headers: { "Cache-Control": "no-store" } });
}
