import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, LegalH, LegalText } from "@/components/legal/InfoPage";
import { LEGAL_UPDATED, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Termos de uso — Prancheta", description: "Termos de uso do Prancheta, o manager de futebol online." };

export default function TermosPage() {
  return (
    <InfoPage kicker="Termos de uso" title={<>Termos de <span className="text-[var(--sun)]">uso</span></>} intro="As regras para usar o Prancheta. Ao criar sua conta, você concorda com elas.">
      <LegalText updated={LEGAL_UPDATED}>
        <LegalH>1. O que é o Prancheta</LegalH>
        <p>
          O Prancheta é um jogo online e gratuito de gerenciamento de futebol, jogado no navegador. Os clubes, jogadores e
          competições do jogo são fictícios; nomes e escudos de clubes são criados pelos próprios técnicos.
        </p>

        <LegalH>2. Sua conta</LegalH>
        <ul>
          <li>O acesso é feito com uma conta Google. Cada conta pode ter um único clube.</li>
          <li>Você é responsável pelo uso da sua conta. Não compartilhe o acesso com outras pessoas.</li>
          <li>Se você tem menos de 18 anos, use o jogo com a autorização dos seus pais ou responsáveis.</li>
        </ul>

        <LegalH>3. Moedas, cartas e pacotes</LegalH>
        <ul>
          <li>Moedas, cartas, Pacotes de Recompensa, Fichas, medalhas e demais itens são virtuais e existem só dentro do jogo.</li>
          <li>Eles não têm valor em dinheiro, não podem ser vendidos, trocados por dinheiro nem transferidos para outra conta.</li>
          <li>Pacotes de Recompensa (que têm prêmio sorteado) só se ganham jogando: não são vendidos.</li>
          <li>
            Podemos ajustar regras, preços e prêmios do jogo para manter o equilíbrio (por exemplo, valores do leilão ou chances
            dos pacotes).
          </li>
        </ul>

        <LegalH>4. Loja e compras</LegalH>
        <ul>
          <li>
            A Loja vende <b>pacotes de cartas</b> (cartas Mito, moedas do jogo, Fichas e estilos) e <b>itens visuais</b> (cores de
            nome, selos, molduras e estilos de carta). As cartas Mito têm a força das cartas mais raras do jogo e podem ajudar nas
            partidas; os itens visuais mudam só a aparência.
          </li>
          <li>Cada pacote tem conteúdo fixo, mostrado antes da compra: as cartas que vêm nele estão na vitrine. Não há sorteio pago.</li>
          <li>
            O pagamento é feito pelo Mercado Pago (Pix ou cartão). Não recebemos nem guardamos dados do seu cartão. Os itens são
            entregues na sua conta assim que o Mercado Pago confirma o pagamento.
          </li>
          <li>
            Você pode pedir o reembolso em até 7 dias depois da compra pelo e-mail do suporte, desde que as Fichas e as moedas do
            pacote ainda não tenham sido usadas. No reembolso, as cartas, as Fichas, as moedas e os itens do pacote são retirados
            da conta.
          </li>
          <li>
            Se a conta for excluída ou bloqueada por quebra destas regras, as cartas, as Fichas e os itens são perdidos. Se o jogo for
            encerrado, avisaremos com antecedência no próprio jogo.
          </li>
          <li>Se você tem menos de 18 anos, só compre com a autorização dos seus pais ou responsáveis.</li>
        </ul>

        <LegalH>5. Regras de convivência</LegalH>
        <p>Não é permitido:</p>
        <ul>
          <li>usar nomes, siglas ou escudos ofensivos, discriminatórios, de cunho sexual ou que imitem marcas e pessoas reais;</li>
          <li>criar várias contas para ganhar vantagens (por exemplo, prêmios de convite);</li>
          <li>contestar um pagamento indevidamente depois de receber os itens;</li>
          <li>usar programas, robôs ou falhas do jogo para ganhar vantagem, ou tentar invadir ou sobrecarregar o serviço;</li>
          <li>assediar, ameaçar ou enganar outros técnicos.</li>
        </ul>
        <p>
          Se uma regra for quebrada, podemos renomear o clube, retirar itens obtidos de forma irregular, suspender ou encerrar a
          conta.
        </p>

        <LegalH>6. O serviço</LegalH>
        <ul>
          <li>
            O jogo é oferecido como está. Fazemos o possível para mantê-lo no ar, mas podem acontecer falhas, manutenções e
            mudanças.
          </li>
          <li>Podemos mudar, adicionar ou retirar funções do jogo, e encerrar o serviço avisando com antecedência no próprio jogo.</li>
          <li>Partidas são simuladas por computador; o resultado oficial é o calculado pelo jogo.</li>
        </ul>

        <LegalH>7. Seus dados</LegalH>
        <p>
          Como tratamos seus dados está na <Link href="/privacidade">Política de privacidade</Link>.
        </p>

        <LegalH>8. Mudanças nestes termos</LegalH>
        <p>Podemos atualizar estes termos. Quando a mudança for importante, avisamos no jogo. Continuar jogando depois do aviso significa concordar com a nova versão.</p>

        <LegalH>9. Contato</LegalH>
        <p>
          Dúvidas sobre estes termos: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Estes termos seguem as leis do Brasil.
        </p>
      </LegalText>
    </InfoPage>
  );
}
