// Envio pelos formulários do site (Resend). Sem import do Next nem alias "@/":
// assim scripts/teste-formularios.mts roda este arquivo direto no Node.
//
// Variáveis (ver .env.example):
//   RESEND_API_KEY      chave do Resend; sem ela a rota responde 500
//   CONTACT_TO_EMAIL    destino (padrão otimizapiconsultora@gmail.com)
//   CONTACT_FROM_EMAIL  remetente. Sem ela usa o endereço de teste do Resend, que só
//                       entrega ao e-mail dono da conta Resend (o Gmail da Otimiza).
//                       Com o domínio verificado: "Site Otimiza <no-reply@otimizaconsultoria.org>"
//   CONTACT_DRY_RUN=1   só registra no console e responde ok (desligado por padrão)

export const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export interface Email {
  subject: string;
  html: string;
  text: string;
  replyTo: string;
}

export type SendResult =
  | { ok: true; dryRun: boolean }
  | { ok: false; status: number; error: string };

export async function sendEmail(
  email: Email,
  env: Record<string, string | undefined> = process.env
): Promise<SendResult> {
  const to = env.CONTACT_TO_EMAIL || "otimizapiconsultora@gmail.com";
  const from = env.CONTACT_FROM_EMAIL || "Site Otimiza <onboarding@resend.dev>";

  if (env.CONTACT_DRY_RUN === "1") {
    console.info("[CONTACT_DRY_RUN] e-mail não enviado:", {
      from,
      to,
      replyTo: email.replyTo,
      subject: email.subject,
      text: email.text,
    });
    return { ok: true, dryRun: true };
  }

  const key = env.RESEND_API_KEY;
  if (!key) {
    return { ok: false, status: 500, error: "Serviço de e-mail não configurado no servidor." };
  }

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email.replyTo,
        subject: email.subject.replace(/[\r\n]+/g, " "), // campos do visitante não quebram o cabeçalho
        html: email.html,
        text: email.text,
      }),
    });
  } catch {
    return { ok: false, status: 502, error: "Falha de conexão com o serviço de e-mail." };
  }

  if (!response.ok) {
    // O detalhe do Resend fica no log do servidor; o visitante vê só a mensagem genérica.
    console.error("[email] Resend recusou:", response.status, await response.text().catch(() => ""));
    return { ok: false, status: 502, error: "Falha no envio de e-mail." };
  }

  return { ok: true, dryRun: false };
}
