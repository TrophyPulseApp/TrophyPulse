<p align="center">
  <img src="./resources/trophypulse-logo.png" alt="TrophyPulse" width="720">
</p>

<p align="center">
  <strong>Suas conquistas da Steam, em outro nível.</strong><br>
  Notificações inspiradas no PlayStation 5, monitoramento local e integração com Discord.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.0.0-1677ff?style=for-the-badge" alt="Versão 2.0.0">
  <img src="https://img.shields.io/badge/platform-Linux-222?style=for-the-badge&logo=linux" alt="Linux">
  <img src="https://img.shields.io/badge/license-MIT-16a34a?style=for-the-badge" alt="Licença MIT">
  <img src="https://img.shields.io/badge/Electron-TypeScript-478?style=for-the-badge&logo=electron" alt="Electron e TypeScript">
</p>

---

## Sobre o projeto

O **TrophyPulse** acompanha o desbloqueio de conquistas dos seus jogos da Steam e transforma cada conquista em uma notificação visual inspirada na experiência dos consoles PlayStation.

O monitoramento é feito a partir dos arquivos locais da Steam, sem exigir uma Steam Web API Key. O aplicativo mantém o histórico no computador e oferece integração opcional com um bot do Discord e o Supabase para recursos sociais e sincronização.

## Demonstração

> **Adicione capturas reais do aplicativo nesta seção.** GIFs curtos e screenshots da interface ajudam quem visita o repositório a entender o produto rapidamente.

| Notificações | Dashboard |
|:--:|:--:|
| `docs/assets/notification-demo.gif` | `docs/assets/dashboard.png` |
| **Página de conquistas** | **Integração com Discord** |
| `docs/assets/achievements.png` | `docs/assets/discord-profile.png` |

Os caminhos acima são sugestões de organização. Inclua os arquivos correspondentes no repositório ou remova esta tabela até ter as imagens.

## Funcionalidades

### Monitoramento e notificações
- **Leitura local:** monitora arquivos de estatísticas e esquemas da Steam, incluindo `UserGameStats_*.bin` e `UserGameStatsSchema_*.bin`.
- **Sem Steam Web API Key:** a detecção utiliza os dados locais disponíveis no cliente Steam.
- **Detecção de alterações:** utiliza `chokidar` para acompanhar mudanças nos arquivos monitorados.
- **Notificações visuais:** overlay transparente, com interação *click-through*.
- **Identidade visual:** cards translúcidos, ícones de conquistas e sons personalizados (`.m4a`).
- **Raridade:** consulta o endpoint público `GetGlobalAchievementPercentagesForApp` da Valve para classificar conquistas por percentual global.

### Dashboard e histórico
- Visão geral de nível, XP, jogo ativo e indicadores de progresso.
- Página de conquistas com pesquisa, filtros combinados, ordenação e paginação.
- Alternância entre visualização em lista e grade.
- Histórico persistido em SQLite para evitar notificações duplicadas.
- Configurações locais para volume, áudio e duração das notificações.

### Integração com Discord
- Vinculação da conta Steam por meio do comando `/vincular` e de um código temporário de uso único.
- Comando `/perfil`, com card visual contendo nível, XP, troféus e conquistas recentes.
- Comando `/ranking`, com classificação paginada.
- Comando `/setup-canal` para configuração do canal de divulgação.
- Sincronização manual das conquistas locais com o serviço remoto.

### Execução em segundo plano
- Integração com a bandeja do sistema (*System Tray*).
- Ao fechar a janela, o aplicativo pode continuar ativo em segundo plano.

## Arquitetura em alto nível

O fluxo abaixo é **conceitual** e resume os componentes descritos neste projeto. Consulte o código-fonte para os detalhes de implementação e comunicação entre processos.

```mermaid
flowchart TD
    A[Steam Client<br/>Arquivos locais] --> B[Monitoramento<br/>chokidar]
    B --> C[Core do TrophyPulse<br/>Electron + Node.js]
    C --> D[Parser de estatísticas]
    D --> E[SQLite local]
    C --> F[Renderer<br/>React + Vite]
    C --> G[Overlay de conquistas]
    C -. sincronização opcional .-> H[Serviço / Supabase]
    H <--> I[Bot oficial do Discord]
```

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Aplicação desktop | Electron, Node.js e TypeScript |
| Interface | React, Vite, Framer Motion e Lucide |
| Banco local | SQLite com `better-sqlite3` |
| Monitoramento | `chokidar` |
| Integrações | Endpoint público de raridade da Steam, Discord.js v14 e Supabase/PostgreSQL |
| Renderização de cards | `@napi-rs/canvas` |
| Empacotamento | `electron-builder` com AppImage |

## Requisitos

### Usuário
- Linux com cliente Steam instalado.
- Acesso aos arquivos locais de dados da Steam.
- Ambiente gráfico compatível com a execução de aplicações Electron.

### Desenvolvimento
- Node.js em uma versão compatível com as dependências do projeto.
- npm ou o gerenciador de pacotes adotado pelo repositório.
- Git.

> Verifique a versão de Node.js recomendada e os scripts disponíveis no `package.json` antes de definir um ambiente de desenvolvimento ou publicar instruções específicas.

## Instalação no Linux

1. Acesse a página de [Releases](https://github.com/TrophyPulseApp/TrophyPulse/releases).
2. Baixe o arquivo AppImage da versão desejada.
3. Conceda permissão de execução:

   ```bash
   chmod +x TrophyPulse_V2.0.0.AppImage
   ```

4. Execute:

   ```bash
   ./TrophyPulse_V2.0.0.AppImage
   ```

### Observação sobre Wayland

Em ambientes Wayland, o posicionamento de janelas e o comportamento de transparência/*click-through* podem variar conforme o compositor. O empacotamento atual utiliza um wrapper para iniciar o aplicativo via XWayland (`--ozone-platform=x11`), buscando manter o comportamento esperado do overlay.

Se houver problemas gráficos, informe a distribuição, o compositor e a versão do TrophyPulse ao abrir uma issue.

## Executar em desenvolvimento

Clone o repositório e instale as dependências:

```bash
git clone https://github.com/TrophyPulseApp/TrophyPulse.git
cd TrophyPulse
npm install
```

Em seguida, consulte os scripts do `package.json` para iniciar o modo de desenvolvimento e gerar a versão de produção. Os comandos exatos podem variar conforme a configuração do projeto.

## Integração e sincronização

O monitoramento e o histórico local são funcionalidades do aplicativo desktop. Os recursos de vinculação e sincronização com Discord/Supabase dependem dos serviços remotos correspondentes.

Na versão 2.0.0, o fluxo documentado é:
1. Iniciar a vinculação pelo comando `/vincular` no Discord.
2. Utilizar o código temporário apresentado pelo fluxo de vinculação no aplicativo.
3. Acionar **Sincronizar** nas Configurações para enviar as conquistas locais.
4. Consultar os recursos disponíveis no bot, como `/perfil` e `/ranking`.

A sincronização descrita no projeto possui limite de frequência de quatro sincronizações por dia. O servidor também aplica controle de tentativas e *rate limit*.

## Privacidade e segurança

- O monitoramento das conquistas utiliza arquivos locais da Steam e não exige Steam Web API Key.
- O histórico de conquistas é mantido no SQLite local.
- A sincronização com a nuvem é uma funcionalidade separada do monitoramento local.
- O vínculo entre Discord e Steam utiliza um código temporário de uso único, com validade informada de 10 minutos.
- O projeto informa armazenar no Supabase o vínculo `discord_id ↔ steam_id64` e o hash SHA-256 do token, em vez do token em texto puro.

**Importante:** ao utilizar a sincronização, dados de conquistas e identificadores necessários ao vínculo são enviados aos serviços remotos envolvidos. Consulte a implementação e as políticas dos serviços para identificar precisamente os campos transmitidos, o período de retenção e o processo de desvinculação.

## Roadmap

- [x] **v1.0.0** — Monitoramento local, overlay, áudio, SQLite, HomePage, Configurações, System Tray e build Linux.
- [x] **v1.1.0** — Página de conquistas com pesquisa e filtros.
- [x] **v1.2.0** — Integração com Discord Webhook.
- [x] **v2.0.0** — Bot oficial, vinculação com Supabase, sincronização manual, perfil, ranking e novo design system.
- [ ] Anúncio automático em canais configurados quando uma conquista for desbloqueada.
- [ ] Cargos automáticos no Discord por marcos ou nível.
- [ ] Build para Windows (`.exe` / NSIS).
- [ ] Sincronização opcional de configurações na nuvem.

## Contribuição

Contribuições, sugestões e relatos de problemas são bem-vindos.

1. Verifique se já existe uma issue relacionada.
2. Abra uma issue descrevendo o problema ou a melhoria proposta.
3. Para contribuir com código, crie um fork e uma branch específica para sua alteração.
4. Envie um Pull Request explicando o que foi alterado e como testar.

Antes de enviar uma contribuição, procure manter o padrão de código e a organização já utilizados no projeto.

## Problemas e sugestões

Encontrou um bug ou tem uma ideia para o TrophyPulse?

- [Abrir uma issue](https://github.com/TrophyPulseApp/TrophyPulse/issues)
- [Consultar as releases](https://github.com/TrophyPulseApp/TrophyPulse/releases)

Ao relatar um problema, inclua, quando possível, a versão do TrophyPulse, a distribuição Linux, o ambiente gráfico (X11/Wayland e compositor) e os passos para reproduzi-lo. Não publique tokens, códigos de vinculação ou credenciais.

## Licença

Este projeto é distribuído sob a licença **MIT**. Consulte o arquivo [LICENSE](LICENSE) para obter o texto completo.
