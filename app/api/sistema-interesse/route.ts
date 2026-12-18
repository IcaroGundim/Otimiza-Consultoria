import { NextResponse } from "next/server";
import { escapeHtml, sendEmail } from "@/lib/email";
import { emailInteresse, interesseSchema } from "@/lib/sistema-interesse";

// Questionário do Sistema Otimiza. Nada fica gravado no servidor: as
// respostas vão só para o e-mail da Otimiza, com "responder para" no e-mail
// de quem preencheu. Mesmo envio de /api/contact (lib/email.ts).
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Payload inválido." }, { status: 400 });
  }

  const parsed = interesseSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: first?.message ?? "Revise as respostas do questionário.",
        field: first?.path[0],
      },
      { status: 400 }
    );
  }

  const result = await sendEmail(emailInteresse(parsed.data, escapeHtml));
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true });
}
