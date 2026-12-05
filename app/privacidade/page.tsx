import type { Metadata } from "next";
import { InfoPage, LegalH, LegalText } from "@/components/legal/InfoPage";
import { LEGAL_UPDATED, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Privacidade — Prancheta", description: "Política de privacidade do Prancheta: quais dados usamos e por quê." };

export default function PrivacidadePage() {
  return (
    <InfoPage kicker="Privacidade" title={<>Política de <span className="text-[var(--sun)]">privacidade</span></>} intro="Quais dados o Prancheta usa, para quê e como você pode pedir para apagá-los.">
      <LegalText updated={LEGAL_UPDATED}>
        <LegalH>1. Quais dados usamos</LegalH>
        <ul>
          <li>
            <b>Da sua conta Google:</b> e-mail e nome, para criar e identificar sua conta. Não temos acesso à sua senha.
          </li>
          <li>
            <b>Do seu clube:</b> nome, sigla, escudo, uniforme, elenco, escalações, moedas, resultados, lances no leilão,
            conquistas, amigos e convites.
          </li>
          <li>
            <b>De uso:</b> quando você está online e em qual tela do jogo, e os dias em que jogou — para mostrar quem está online e
            entender como o jogo é usado.
          </li>
          <li>
            <b>De compras na Loja:</b> o número do pagamento no Mercado Pago, o pacote, o valor e a situação (aprovado,
            devolvido). Os dados do cartão ou do Pix ficam só com o Mercado Pago.
          </li>
          <li>
            <b>De erros:</b> quando uma tela do jogo dá erro, registramos a tela, a mensagem do erro e o tipo de aparelho e
            navegador, para corrigirmos o problema.
          </li>
        </ul>

        <LegalH>2. Para que usamos</LegalH>
        <ul>
          <li>Fazer o jogo funcionar: seu clube, as partidas, o ranking, o leilão e a lista de amigos.</li>
          <li>Mostrar o nome, a sigla e o escudo do seu clube a outros técnicos (tabelas, partidas, ranking e leilão).</li>
          <li>Corrigir erros, evitar fraudes e manter o jogo equilibrado.</li>
          <li>Entregar as cartas e os itens comprados na Loja e atender pedidos de reembolso.</li>
          <li>Responder quando você entra em contato com o suporte.</li>
        </ul>
        <p>Seu e-mail não aparece para outros técnicos. Não vendemos seus dados e não usamos anúncios nem rastreadores de publicidade.</p>

        <LegalH>3. Quem guarda os dados</LegalH>
        <p>
          Os dados ficam em serviços que contratamos para o jogo funcionar: Supabase (banco de dados e login), Vercel (hospedagem
          do site), Google (login com a conta Google) e Mercado Pago (pagamentos da Loja). Eles só tratam os dados para prestar esse serviço.
        </p>

        <LegalH>4. No seu aparelho</LegalH>
        <p>
          O jogo guarda algumas informações no armazenamento do navegador: a sessão de login, uma cópia do seu clube para abrir
          mais rápido e preferências (como avisos já vistos e um convite recebido). Não usamos cookies de publicidade.
        </p>

        <LegalH>5. Por quanto tempo</LegalH>
        <p>
          Guardamos os dados enquanto sua conta existir. Os registros de pagamento podem ser guardados por mais tempo, quando a
          lei exigir (por exemplo, para fins fiscais). Os registros de erro são apagados com o tempo (guardamos só os mais
          recentes). Ao excluir a conta, apagamos o clube e os dados ligados a ele.
        </p>

        <LegalH>6. Seus direitos</LegalH>
        <p>
          Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir para ver, corrigir ou apagar seus dados, ou excluir sua
          conta. Escreva para <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> a partir do e-mail da sua conta Google,
          para confirmarmos que é você.
        </p>

        <LegalH>7. Crianças e adolescentes</LegalH>
        <p>
          O jogo não pede mais dados do que os necessários para funcionar. Menores de 18 anos devem usar o jogo com a autorização
          dos pais ou responsáveis, que podem pedir a exclusão da conta pelo e-mail acima.
        </p>

        <LegalH>8. Mudanças</LegalH>
        <p>Podemos atualizar esta política. Quando a mudança for importante, avisamos no jogo.</p>
      </LegalText>
    </InfoPage>
  );
}
