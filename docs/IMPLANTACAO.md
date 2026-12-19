# Implantação do site e e-mail dos formulários

Os sócios aprovaram o site em 18/12/2026. Um push na `main` publica sozinho em otimizaconsultoria.org (Vercel).

Falta fazer os dois formulários chegarem por e-mail:
- contato da home: rota `/api/contact`;
- questionário do Sistema Otimiza: rota `/api/sistema-interesse`.

Os dois usam o Resend, em `lib/email.ts`. No e-mail recebido, o "Responder" vai direto para quem preencheu o formulário.

## Caminho rápido (sem mexer em DNS)

Funciona hoje, e o passo 1 qualquer sócio faz.

1. **Resend.** Quem faz: o Gabriel. Leva ~5 min.
   - Crie a conta em https://resend.com **com o Gmail da Otimiza (otimizapiconsultora@gmail.com)**. O plano gratuito basta.
   - Em **API Keys → Create API Key**, dê o nome "site" e escolha a permissão *Sending access*.
   - Copie a chave na hora: ela só aparece uma vez. Não mande a chave por chat nem por e-mail. Entregue pessoalmente, ou cole você mesmo na Vercel, se tiver acesso.
2. **Vercel.** Quem faz: quem tem acesso ao projeto de otimizaconsultoria.org (hoje, o Ícaro). Leva ~2 min.
   - Em **Settings → Environment Variables**, ambiente *Production*, crie só a variável `RESEND_API_KEY` com a chave.
   - Depois, em **Deployments**, faça **Redeploy** do último deploy.
   - Alternativa: o Ícaro adiciona o Gabriel como membro do projeto na Vercel, e o Gabriel faz o resto sozinho.

**Por que dispensa DNS:** sem `CONTACT_FROM_EMAIL`, o site envia como `onboarding@resend.dev`, que é o remetente de teste do Resend. Esse remetente só entrega no e-mail dono da conta do Resend, que é o mesmo que recebe os formulários.

**Limites:**
- o remetente aparece como "resend.dev";
- o plano gratuito tem limite de envios por dia, folgado para formulário de site.

## Caminho definitivo (domínio próprio, quando der)

1. No Resend, em **Domains → Add Domain**, informe `otimizaconsultoria.org`.
2. Cadastre os registros DNS que ele mostrar (TXT e MX de envio) onde o DNS do domínio é gerenciado.
   - Esses registros são do subdomínio de envio. Não mexa nos registros de e-mail que já existem.
3. Clique em **Verify** e espere aparecer *Verified*.
4. Na Vercel, crie `CONTACT_FROM_EMAIL` = `Site Otimiza <no-reply@otimizaconsultoria.org>` e faça **Redeploy**.

## Variáveis

| Variável | Valor | Obrigatória |
|---|---|---|
| `RESEND_API_KEY` | chave do Resend | sim |
| `CONTACT_TO_EMAIL` | padrão `otimizapiconsultora@gmail.com` | não |
| `CONTACT_FROM_EMAIL` | só depois do domínio verificado | não |

Não crie `CONTACT_DRY_RUN` em produção.

## Teste

1. Envie uma mensagem pelo formulário da home e outra pelo questionário de `/sistema-otimiza`.
2. As duas devem chegar em otimizapiconsultora@gmail.com. Na primeira vez, confira o spam.

Se aparecer o erro **"Serviço de e-mail não configurado no servidor"**, falta a `RESEND_API_KEY` ou falta o redeploy.

Se aparecer **"Falha no envio de e-mail"**, o Resend recusou o envio. O motivo fica no log da função na Vercel. Os casos comuns são:
- a conta do Resend foi criada com outro e-mail;
- o domínio ainda não foi verificado e `CONTACT_FROM_EMAIL` já está definida.

## Outras pendências na Vercel (quem tem acesso)

- **Analytics → Enable Web Analytics:** mede visitas sem cookies, incluindo as que vêm do Instagram. Depois de ligar, avise o Claude para pôr o componente no código.
