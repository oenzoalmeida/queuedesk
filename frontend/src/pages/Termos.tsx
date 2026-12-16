import { usePageTitle } from '../usePageTitle'
export default function Termos() {
  usePageTitle('Termos de Uso')
  return (
    <main className="legal-page">
      <article className="legal-card">
        <h1>Termos de Uso</h1>
        <p className="muted">Última atualização: 12 de setembro de 2026 · versão 1.0</p>

        <h2>1. Finalidade e aceitação</h2>
        <p>O QueueDesk é uma aplicação de demonstração para gerenciamento de filas de atendimento. Ao utilizar o sistema, você concorda com estes termos.</p>

        <h2>2. Contas de acesso</h2>
        <p>As telas operacionais (administração e atendimento) exigem conta com papel apropriado. As senhas emitidas pelo totem e o painel de exibição são públicos e não exigem cadastro.</p>

        <h2>3. Uso permitido</h2>
        <p>O sistema é disponibilizado para demonstração e avaliação técnica. Não há garantia de disponibilidade contínua, e os dados podem ser redefinidos sem aviso.</p>

        <h2>4. Conduta</h2>
        <p>É vedado tentar obter acesso a contas de terceiros, sobrecarregar o serviço ou utilizar o sistema para fins ilícitos.</p>

        <h2>5. Propriedade intelectual</h2>
        <p>O código do projeto é do autor, e a marca de terceiros eventualmente citada pertence aos respectivos titulares.</p>

        <h2>6. Limitação de responsabilidade</h2>
        <p>O serviço é fornecido “no estado em que se encontra”, sem garantias de qualquer natureza. Trata-se de um projeto de portfólio, não de um serviço contratado.</p>

        <h2>7. Disponibilidade</h2>
        <p>A demonstração roda em infraestrutura de recursos limitados e pode entrar em suspensão por inatividade ou ser descontinuada.</p>

        <h2>8. Alterações dos termos</h2>
        <p>Estes termos podem ser atualizados; a data de revisão no topo indica a versão vigente.</p>

        <h2>9. Legislação</h2>
        <p>Aplica-se a legislação brasileira, incluindo a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), detalhada na Política de Privacidade.</p>

        <h2>10. Contato</h2>
        <p>Dúvidas: enzoalmeida.dev@outlook.com.</p>

        <p className="legal-links">
          <a href="/privacidade">Política de Privacidade</a> · <a href="/login">Voltar ao login</a>
        </p>
      </article>
    </main>
  )
}
