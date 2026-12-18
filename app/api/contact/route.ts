import { NextResponse } from "next/server";
import { z } from "zod";
import { escapeHtml, sendEmail } from "@/lib/email";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  organization: z.string().trim().max(160).optional(),
  service: z.string().trim().max(120).optional(),
  message: z.string().trim().min(20).max(3000),
});

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload inválido." },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Revise os dados do formulário." },
      { status: 400 }
    );
  }

  const { name, email, organization, service, message } = parsed.data;

  const html = `
    <h2>Novo contato recebido pelo site</h2>
    <p><strong>Nome:</strong> ${escapeHtml(name)}</p>
    <p><strong>E-mail:</strong> ${escapeHtml(email)}</p>
    <p><strong>Instituição:</strong> ${escapeHtml(
      organization || "Não informada"
    )}</p>
    <p><strong>Frente de trabalho:</strong> ${escapeHtml(
      service || "Não informada"
    )}</p>
    <p><strong>Mensagem:</strong></p>
    <p>${escapeHtml(message).replaceAll("\n", "<br />")}</p>
  `;

  const text = [
    "Novo contato recebido pelo site",
    `Nome: ${name}`,
    `E-mail: ${email}`,
    `Instituição: ${organization || "Não informada"}`,
    `Frente de trabalho: ${service || "Não informada"}`,
    "Mensagem:",
    message,
  ].join("\n");

  const result = await sendEmail({
    subject: `[Site Otimiza] Novo contato de ${name}`,
    html,
    text,
    replyTo: email,
  });

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true });
}
