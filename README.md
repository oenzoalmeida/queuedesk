# QueueDesk

Sistema full stack para gerenciamento de filas de atendimento em tempo real: senhas, guichês e o andamento da fila atualizados instantaneamente via WebSocket, com painel administrativo, tela operacional de atendimento e rotas públicas de totem e display.

O projeto separa frontend e backend (React/TypeScript na interface e API Java/Spring Boot com PostgreSQL), com autenticação JWT e autorização por perfil.

## Demonstração

**Aplicação (produção):** https://queueflow-backend-oe.azurewebsites.net

> O endereço antigo (oenzoa-queueflow.web.app) redireciona para o endereço acima. A interface e a API rodam juntas no Azure App Service, na mesma origem. Os dados da demonstração podem ser redefinidos.

**Conta demo (atendente):** `demo@queueflow.app` / `Demo@2026`

O acesso administrativo é provisionado internamente via bootstrap do backend (variáveis `QUEUEFLOW_BOOTSTRAP_*`) e não possui credencial pública.

## Capturas de tela

| Login | Atendimento | Display público |
|---|---|---|
| ![Tela de login](docs/screenshots/login.png) | ![Tela do atendente com senha em atendimento](docs/screenshots/atendimento.png) | ![Display de chamadas](docs/screenshots/display.png) |

| Dashboard administrativo | Totem de senhas | Senha emitida |
|---|---|---|
| ![Dashboard com indicadores operacionais](docs/screenshots/02-dashboard.png) | ![Totem de emissão de senhas](docs/screenshots/03-totem.png) | ![Senha emitida no totem](docs/screenshots/04-totem-senha.png) |

As capturas são reais, geradas pela suíte E2E em navegador (`frontend/e2e/screenshots.spec.ts`, ver [docs/e2e.md](docs/e2e.md)).

## Sobre o projeto

O QueueDesk foi desenvolvido para organizar o fluxo de atendimento de estabelecimentos, permitindo controlar senhas, guichês e o andamento da fila por meio de uma aplicação web, com atualização em tempo real entre as telas.

## Perfis de acesso

**Administrador (ADMIN):** acesso ao painel administrativo e à configuração da operação.

**Atendente (ATTENDANT):** acesso à tela operacional de atendimento.

**Totem e Display:** rotas públicas para emissão e exibição de senhas, sem necessidade de login.

## Principais funcionalidades

Gerenciamento de filas e senhas.

Controle de guichês de atendimento.

Painel com informações da operação.

Atualizações em tempo real com WebSocket (STOMP/SockJS).

Autenticação e autorização com JWT.

Persistência de dados em PostgreSQL com migrações Flyway.

Validação de dados e tratamento centralizado de erros.

Estrutura preparada para execução com Docker.

## Tecnologias

**Frontend:** React, TypeScript, Vite, React Router, Axios, STOMP/SockJS, Lucide React.

**Backend:** Java 21, Spring Boot 4, Spring Web, Spring Data JPA, Spring Security, Spring WebSocket, JWT, Flyway, PostgreSQL.

**Infraestrutura atual:** Docker, Docker Compose, Azure App Service (interface React e API Spring Boot servidas na mesma origem), PostgreSQL gerenciado (Aiven). O Firebase Hosting permanece apenas como redirecionamento legado para o endereço atual.

## Arquitetura / Estrutura

Visão simplificada dos componentes em produção (React e API são servidos na mesma origem):

```mermaid
flowchart LR
  U[Atendente / administrador] --> WEB[Interface React]
  T[Totem público] --> WEB
  WEB --> API[Spring Boot REST / WebSocket]
  API --> DB[(PostgreSQL / Aiven)]
  API --> WS[Atualizações STOMP]
  WS --> D[Display e telas de atendimento]
```

```text
queueflow/
├── backend/          API Spring Boot (REST + WebSocket)
├── frontend/         Aplicação React + TypeScript (Vite)
├── docker-compose.yml
└── Dockerfile
```

## Como executar

Opção 1: Docker Compose (sobem os serviços necessários ao ambiente local):

```bash
docker compose up
```

Opção 2: backend manualmente. O secret JWT não é versionado. Use o perfil local de exemplo:

**Passo 1.** Copie o perfil local e defina o seu secret:

```bash
cp backend/src/main/resources/application-local.yml.example backend/src/main/resources/application-local.yml
```

**Passo 2.** Edite `application-local.yml` e troque `app.jwt.secret` por um secret seu (ex.: string base64 de 32+ caracteres).

**Passo 3.** Rode com o perfil `local` (o frontend em desenvolvimento usa o proxy do Vite para `http://localhost:8080`):

```bash
cd backend
SPRING_PROFILES_ACTIVE=local ./mvnw spring-boot:run
cd ../frontend && npm install && npm run dev
```

Configuração atual de hospedagem na seção [Deploy](#deploy).

## Variáveis de ambiente

Backend em produção (`backend/.env.example`):

| Variável | Descrição |
|---|---|
| `SPRING_DATASOURCE_URL` / `SPRING_DATASOURCE_USERNAME` / `SPRING_DATASOURCE_PASSWORD` | Conexão PostgreSQL |
| `JWT_SECRET` | Secret JWT (obrigatório no perfil `prod`) |
| `FRONTEND_URL` | Origem do frontend para CORS |
| `PORT` | Porta do serviço (padrão 8080) |

Frontend (`frontend/.env.example`): `VITE_API_URL` (origem da API em produção, em desenvolvimento o proxy do Vite cobre) e `VITE_WS_URL` (opcional, derivado da API).

## Segurança e privacidade

Autenticação por JWT e autorização por papel: telas administrativas exigem `ADMIN` e a tela operacional exige `ATTENDANT`.

Senhas armazenadas apenas como hash. A conta administrativa é provisionada internamente pelo bootstrap do backend, sem credencial pública.

Revogação de sessões: logout, troca ou redefinição de senha, "revogar sessões" e desativação de conta invalidam o token no HTTP e suspendem na hora a entrega de mensagens WebSocket já abertas (backend/src/main/java/com/queueflow/config/SessionRevocationService.java e WebSocketConfig.java, com testes em SessionRevocationIT). Limites conhecidos: (1) um WebSocket já aberto não é fechado ativamente, ele permanece conectado, mas deixa de receber dados; (2) o estado de revogação por usuário fica em memória e pressupõe instância única; (3) o papel do usuário é lido no CONNECT e a mudança de papel não é reavaliada em socket aberto, hoje não existe endpoint que altere papéis.

Totem e display são públicos por design e não coletam dados pessoais dos clientes atendidos.

Páginas de [Termos de Uso](https://queueflow-backend-oe.azurewebsites.net/termos) e [Política de Privacidade](https://queueflow-backend-oe.azurewebsites.net/privacidade) disponíveis no rodapé do login.

## Testes

Backend: testes automatizados (integração e política de chamada de senhas) executados com `./mvnw test` e validados no CI a cada push.

Frontend: testes automatizados com Vitest + Testing Library (`npm test` em `frontend/`), cobrindo formatação de erros da API, rótulos de status e o fluxo de login; build também validado no CI.

## Deploy

Interface e API (produção): `https://queueflow-backend-oe.azurewebsites.net` (a interface React é compilada na imagem Docker e servida pelo Spring Boot, mesma origem da API; cookie de sessão `HttpOnly; Secure; SameSite=Lax`, que funciona no Safari). O Firebase Hosting (`oenzoa-queueflow.web.app`) só redireciona (301) para o endereço acima.

Hospedagem: Azure App Service B1, container GHCR, Always On + WebSockets.

Banco de dados: PostgreSQL gerenciado no Aiven.

## Status

Versão estável publicada e em produção nos links acima.

## Limitações conhecidas

O backend está documentado em Azure App Service B1 com Always On. Com o Always On ativo, o backend não hiberna por inatividade. Reinícios ou novas publicações ainda podem exigir a reconexão do WebSocket. Os dados da demonstração podem ser redefinidos.

O projeto atende a um único estabelecimento por instância.

O frontend possui testes automatizados (Vitest + Testing Library) executados no CI, além da validação de build.

## Autor

Enzo Almeida
