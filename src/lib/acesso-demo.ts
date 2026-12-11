/** Identidade fictícia do desafio. Não representa autenticação de produção. */
export const COOKIE_SESSAO_DEMO = "aurora-demo-session";
export const COOKIE_MENU = "aurora-menu";
export const EMAIL_DEMO = "helena@clinicaaurora.com.br";
export const SENHA_DEMO = "aurora123";

export function credenciaisDemoValidas(email: unknown, senha: unknown) {
  return typeof email === "string" && email.trim().toLowerCase() === EMAIL_DEMO && senha === SENHA_DEMO;
}
