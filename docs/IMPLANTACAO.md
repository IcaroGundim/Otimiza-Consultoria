# Implantação do site e e-mail dos formulários

Site aprovado pelos sócios em 18/12/2026. Push na `main` publica sozinho em otimizaconsultoria.org (Vercel).

O que falta é fazer os dois formulários chegarem por e-mail:
- contato da home: rota `/api/contact`;
- questionário do Sistema Otimiza: rota `/api/sistema-interesse`.

Os dois usam o Resend, em `lib/email.ts`. O "Responder" do e-mail recebido vai direto para quem preencheu o formulário.

## 1. Resend (serviço que envia o e-mail)

1. Crie a conta em https://resend.com. O ideal é entrar com o Gmail da Otimiza, para a conta ser da empresa e não de uma pessoa. O plano gratuito basta.
2. Em **Domains → Add Domain**, informe `otimizaconsultoria.org`.
3. O Resend mostra alguns registros DNS (TXT e MX, para DKIM e SPF de envio). Cadastre-os onde o DNS do domínio é gerenciado (registrador ou Vercel).
   - Os registros são do subdomínio de envio. Não mexa nos registros de e-mail que já existirem.
4. Clique em **Verify** e espere ficar *Verified*. Pode levar de minutos a algumas horas.
5. Em **API Keys → Create API Key**, escolha permissão *Sending access*, restrita ao domínio.
   - Copie a chave na hora: ela só aparece uma vez.
   - Não mande a chave por chat. Cole direto na Vercel (passo 2).

## 2. Vercel (projeto que serve otimizaconsultoria.org)

Em **Settings → Environment Variables**, ambiente *Production*:

| Variável | Valor |
|---|---|
| `RESEND_API_KEY` | a chave criada no passo 1.5 |
| `CONTACT_TO_EMAIL` | e-mail da Otimiza que recebe os formulários (o Gabriel passa; fora do repositório porque ele é público) |
| `CONTACT_FROM_EMAIL` | `Site Otimiza <no-reply@otimizaconsultoria.org>` |

Não crie `CONTACT_DRY_RUN` em produção.

Depois, em **Deployments**, faça **Redeploy** do último deploy: as variáveis só valem em deploy novo.

## 3. Teste

1. Envie uma mensagem pelo formulário de contato da home.
2. Envie outra pelo questionário de `/sistema-otimiza`.
3. As duas devem chegar no e-mail de `CONTACT_TO_EMAIL`. Confira também a pasta de spam na primeira vez.

Se aparecer o erro "Serviço de e-mail não configurado no servidor", falta a `RESEND_API_KEY` ou o redeploy.

Se aparecer "Falha no envio de e-mail", o Resend recusou o envio. O motivo fica no log da função na Vercel. O mais comum é domínio ainda não verificado.
