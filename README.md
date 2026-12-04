

# 🏷️ UniSys Matrículas 👨‍💻

> [!NOTE]
> Sistema web de matrículas universitárias integrado ao Supabase para gestão acadêmica, seleção de disciplinas (4 obrigatórias e 2 optativas), controle de turmas (mínimo de 3 e máximo de 60 alunos), períodos letivos e notificações de cobrança com boleto em PDF. **Centraliza o fluxo entre secretaria, alunos e professores com persistência em tempo real.**
> 
> <img width="415" height="205" alt="{AD8ABA92-3387-4702-876E-553B971F0F13}" src="https://github.com/user-attachments/assets/f6c831f8-80a6-477a-a8e1-c981f26ff6b6" />


<table>
  <tr>
    <td width="800px">
      <div align="justify">
        Este <b>README.md</b> apresenta um template organizado, ideal para servir como referência acadêmica e profissional em projetos de desenvolvimento, desde trabalhos da faculdade até projetos desenvolvidos para etapas técnicas de processos seletivos. Ele reúne as <i>seções essenciais</i> recomendadas pelo <a href="https://github.com/joaopauloaramuni">Prof. Dr. João Paulo Aramuni</a>, permitindo <i>organização clara</i>, <i>documentação eficiente</i> e <i>padronização</i> entre diferentes trabalhos. O objetivo deste esqueleto é <b>facilitar a construção de projetos bem documentados</b>, oferecendo um <i>guia completo</i> que inclui <b>boas práticas</b>, instruções de execução, tecnologias utilizadas, arquitetura, estruturas de pastas, testes, links úteis e orientações para colaboração. Esse template ajuda estudantes a desenvolverem <b>documentação de qualidade profissional</b> desde os primeiros períodos, promovendo <i>clareza</i>, <i>reprodutibilidade</i> e <i>padronização</i> nos projetos.
      </div>
    </td>
    <td>
      <div>
        <img src="https://joaopauloaramuni.github.io/image/cc-puc.jpg" alt="Logo do Projeto" width="120px"/>
      </div>
    </td>
  </tr> 
</table>

---

## 🚧 Status do Projeto

[![Versão](https://img.shields.io/badge/Versão-v1.0.0-blue?style=for-the-badge)](https://github.com/Livia834)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Licença](https://img.shields.io/badge/Licença-MIT-007ec6?style=for-the-badge&logo=opensourceinitiative)

---

## 📚 Índice
- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
  - [Diagramas de Referência](#diagramas-de-referência)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Configuração do Supabase](#configuração-do-supabase)
  - [Instalação e Execução Local](#instalação-e-execução-local)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Documentações Utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradgradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis
* 🌐 **Demo Online (Ainda não hospedado):** [Acesse a Aplicação Web](<link-da-demo-web>) 
  > 💻 **Descrição:** Link para a aplicação em ambiente de produção (hospedada em servidor estático, como GitHub Pages, Vercel ou Netlify).
* 📖 **Documentação:** [Supabase Docs](https://supabase.com/docs)
  > 📚 **Descrição:** Documentação oficial do Supabase para autenticação, banco PostgreSQL e funções/políticas.

---

## 📝 Sobre o Projeto
O **UniSys Matrículas** foi criado para informatizar e organizar o processo de matrícula universitária, substituindo controles manuais ou planilhas desconexas por um fluxo digital integrado entre **Secretaria**, **Alunos** e **Professores**.

- **Por que ele existe** — Atender aos requisitos de um sistema acadêmico de matrículas semestral com regras claras de formação de turmas, limites por modalidade de disciplina e integração com cobrança.
- **Qual problema ele resolve** — Evita inscrições acima da capacidade das turmas (máximo de 60 alunos), cancela automaticamente disciplinas sem quorum mínimo (menos de 3 alunos ao encerrar o período), permite cancelamento de matrículas durante o período e organiza a emissão/baixa de cobranças.
- **Qual o contexto** — Projeto acadêmico/web voltado à gestão universitária e simulação completa do ciclo semestral de matrículas.
- **Onde ele pode ser utilizado** — Em ambientes acadêmicos, demonstrações de engenharia de software e portais universitários de matrícula.

Com o sistema, a secretaria mantém cursos, disciplinas, professores e alunos, abre e encerra períodos letivos, acompanha as matrículas recebidas e controla cobranças; o aluno seleciona até **4 disciplinas obrigatórias (1ª opção)** e **2 optativas (alternativas)**, cancela matrículas quando necessário, recebe notificação de cobrança e baixa o boleto em PDF; e o professor consulta os alunos matriculados em suas disciplinas.

### 🔐 Credenciais de Teste do Sistema

* **Secretaria:**
  * `secretaria@universidade.edu.br` / `Secretaria#2026`
* **Professores:**
  * `professor@universidade.edu.br` / `Carlos#2026`
  * `professor1@universidade.edu.br` / `Fernanda#2026`
  * `professor2@universidade.edu.br` / `Rafael#2026`
  * `professor3@universidade.edu.br` / `Juliana#2026`
* **Alunos:**
  * `aluno@universidade.edu.br` / `AlunoEx#2026`
  * `aluno1@universidade.edu.br` / `Mariana#2026`
  * `aluno2@universidade.edu.br` / `Lucas#2026`
  * `aluno3@universidade.edu.br` / `Beatriz#2026`
  * `aluno4@universidade.edu.br` / `Gabriel#2026`

---

## ✨ Funcionalidades Principais
- 🔐 **Autenticação Segura:** Login com validação por e-mail e senha via Supabase Auth e controle de acesso por perfil (`ALUNO`, `PROFESSOR`, `SECRETARIA`).
- 📈 **Painel de Controle:** Portais específicos para Secretaria, Aluno e Professor com acompanhamento de turmas, vagas, créditos e status do período letivo.
- ⚙️ **Gerenciamento de CRUD:** Cadastro, edição, consulta e exclusão de cursos, disciplinas, professores e alunos integrados ao banco de dados.
- 📊 **Relatórios Exportáveis:** Geração e visualização/impressão de boleto em PDF para cobrança das disciplinas do semestre.
- 🌐 **Ciclo de Períodos e Semestres:** Abertura e encerramento de períodos de matrícula, com reativação/preservação de disciplinas e limpeza de inscrições ao iniciar novo ciclo semestral.
- 🧵 **Regras de Turma e Matrícula:** Limite de **4 obrigatórias** e **2 optativas** por aluno, mínimo de **3 alunos** para manter turma ativa no encerramento e máximo de **60 alunos** por disciplina.
- 🔄 **Persistência em Tempo Real:** Conexão direta com Supabase (PostgreSQL, Auth e API REST/RPC).
- 📨 **Sistema de Notificações:** Notificação de cobrança ao aluno após encerramento/envio pela secretaria, status **Pendente** / **Pago** controlado exclusivamente pela secretaria e cancelamento de matrícula pelo aluno.

---

## 🛠 Tecnologias Utilizadas

As seguintes ferramentas, frameworks e bibliotecas foram utilizados na construção deste projeto:

### 💻 Front-end

* **Estrutura e Marcação:** HTML5 (`index.html`, `dashboard.html`)
* **Estilização:** CSS3 (`css/style.css`) e Bootstrap
* **Linguagem:** JavaScript Vanilla ES6+ (`js/auth.js`, `js/aluno.js`, `js/professor.js`, `js/secretaria.js`, `js/supabaseClient.js`)
* **Execução Local:** Servidor web estático / VS Code Live Server

### 🖥️ Back-end e Dados

* **Plataforma BaaS:** Supabase (Auth, PostgREST, Triggers/Functions e PL/pgSQL)
* **Banco de Dados:** PostgreSQL (`perfis`, `cursos`, `disciplinas`, `matriculas`, `periodos_matricula`, `notificacoes_cobranca`)
* **Cliente:** Supabase JS Client (`@supabase/supabase-js`)
* **Autenticação:** Supabase Auth (e-mail e senha com sessão autenticada)

---

## 🏗 Arquitetura

O **UniSys Matrículas** utiliza uma arquitetura cliente-servidor baseada em aplicação web front-end conectada diretamente ao **Supabase** (PostgreSQL + Auth):

- **Visão geral da arquitetura** — Camada de apresentação web (`index.html` e `dashboard.html`) com módulos especializados por perfil (`js/auth.js`, `js/aluno.js`, `js/professor.js`, `js/secretaria.js`) e cliente centralizado (`js/supabaseClient.js`), comunicando-se com o banco PostgreSQL e o serviço de autenticação do Supabase.
- **Principais componentes** — Autenticação de usuários, painel da secretaria (currículo, períodos, matrículas recebidas, usuários e cobranças), portal do aluno (seleção de 4 obrigatórias e 2 optativas, cancelamento, notificação e boleto em PDF) e painel do professor (consulta de turmas e alunos matriculados).
- **Padrões de design adotados** — Separação de responsabilidades por domínio/perfil nos módulos JS e validações de regras de negócio tanto na interface quanto no banco PostgreSQL.
- **Fluxo de dados** — Login valida credenciais no Supabase Auth e carrega o perfil do usuário; operações de matrícula, cancelamento, encerramento de período e cobrança persistem nas tabelas do PostgreSQL e refletem na interface.
- **Tecnologias utilizadas em cada camada** — Front-end em HTML/CSS/JS + Bootstrap + Supabase JS; camada de dados e autenticação em PostgreSQL + Supabase Auth.
- **Decisões arquiteturais importantes** — Controle de matrícula baseado no estado do período (`ativo = true/false`) sem bloqueio rígido por data no front-end, teto de 60 alunos por disciplina e baixa de pagamento restrita à secretaria.
- **Trade-offs** — A lógica no cliente agiliza a interface interativa, exigindo consistência constante entre os scripts do front-end e as funções/políticas configuradas no Supabase.

### Diagramas de Referência

| Diagrama de Arquitetura | Detalhe da Arquitetura |
| :---: | :---: |
| **Visão Geral (Macro)** | **Camada de Dados (Supabase)** |
| <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Diagrama de Visão Geral do Sistema" width="120px" height="120px"> | <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Diagrama do Supabase" width="120px" height="120px"> |
| **Modelo de Dados (Entidades)** | **Fluxo de Autenticação** |
| <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Diagrama de Entidade-Relacionamento (DER)" width="120px" height="120px"> | <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Diagrama de Sequência de Login" width="120px" height="120px"> |

---

## 🔧 Instalação e Execução

### Pré-requisitos
Certifique-se de ter o ambiente configurado antes de rodar:

* **Navegador Web moderno** (Chrome, Edge, Firefox) e **servidor local estático** (como VS Code Live Server, `npx serve` ou Python `http.server`).
* **Conta e projeto no Supabase** com as tabelas (`perfis`, `cursos`, `disciplinas`, `matriculas`, `periodos_matricula`, `notificacoes_cobranca`) e usuários de teste configurados.

---

### 🔑 Configuração do Supabase

1. Crie um projeto no **Supabase** e abra o **SQL Editor** para executar os scripts de criação das tabelas, políticas RLS e funções (como `validar_nova_matricula`).
2. Copie a **Project URL** e a **anon public key** nas configurações do projeto (`Project Settings > API`).
3. Configure esses valores em `js/supabaseClient.js` (evitando expor chaves privadas no código front-end).

---

### ⚡ Instalação e Execução Local

1. **Clone o repositório:**

```bash
git clone <URL_DO_SEU_REPOSITÓRIO>
cd <pasta-do-projeto>
```

2. **Sirva os arquivos estáticos em um servidor local:**

* **Com VS Code:** abra a pasta no VS Code, clique com o botão direito em `index.html` e selecione **Open with Live Server**.
* **Com Node (`serve`):**
  ```bash
  npx serve .
  ```
* **Com Python:**
  ```bash
  python -m http.server 5500
  ```

3. **Acesse no navegador:** abra o endereço local exibido pelo servidor (ex.: `http://localhost:5500` ou porta do Live Server) e faça login com uma das credenciais de teste.

---

## 🚀 Deploy

1. **Prepare os arquivos estáticos:** garanta que `index.html`, `dashboard.html`, `css/` e `js/` estejam atualizados e apontando para o projeto Supabase de produção.
2. **Publique na hospedagem estática:** envie o repositório ou faça upload dos arquivos em um provedor como **GitHub Pages**, **Vercel** ou **Netlify**.
3. **Atualização de versão:** após publicar novas alterações, recarregue a página no navegador com `Ctrl + F5` para limpar o cache e carregar os scripts mais recentes.

---

## 📂 Estrutura de Pastas

```
.
├── index.html                   # 🌐 Tela de login e autenticação do sistema
├── dashboard.html               # 📊 Painel principal (Secretaria, Aluno e Professor)
├── css/
│   └── style.css                # 🎨 Estilos visuais da aplicação
├── js/
│   ├── supabaseClient.js        # 🔌 Inicialização e conexão com o Supabase
│   ├── auth.js                  # 🔐 Fluxo de login, sessão e verificação de perfil
│   ├── secretaria.js            # 🏛️ Gestão de cursos, disciplinas, períodos, usuários e cobranças
│   ├── aluno.js                 # 🎓 Matrícula (4 obrigatórias / 2 optativas), cancelamento e boleto PDF
│   └── professor.js             # 👨‍🏫 Consulta de disciplinas e alunos matriculados
├── .gitignore                   # 🧹 Ignora arquivos e pastas desnecessárias
├── README.md                    # 📘 Documentação principal do projeto
└── LICENSE                      # ⚖️ Licença do projeto
```

---

## 🎥 Demonstração

Para melhor visualização, as telas principais estão organizadas lado a lado.

| Tela | Captura de Tela |
| :---: | :---: |
| **Tela de Login (`index.html`)** | **Dashboard Geral (`dashboard.html`)** |
| <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Tela de Login" width="120px" height="120px"> | <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Tela de Dashboard" width="120px" height="120px"> |
| **Portal da Secretaria** | **Portal do Aluno** |
| <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Portal da Secretaria" width="120px" height="120px"> | <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Portal do Aluno" width="120px" height="120px"> |
| **Portal do Professor** | **Boleto / Cobrança em PDF** |
| <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Portal do Professor" width="120px" height="120px"> | <img src="https://joaopauloaramuni.github.io/image/aramunilogo.png" alt="Boleto em PDF" width="120px" height="120px"> |

---

## 🔗 Documentações Utilizadas

* 📖 **Banco e Auth:** [Documentação Oficial do **Supabase**](https://supabase.com/docs)
* 📖 **Estilização:** [Documentação do **Bootstrap**](https://getbootstrap.com/docs/)
* 📖 **Linguagem:** [Guia JavaScript **MDN Web Docs**](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
* 📖 **Guia de Estilo:** [**Conventional Commits**](https://www.conventionalcommits.org/en/v1.0.0/)

---

## 👥 Autores
Liste os principais contribuidores. Você pode usar links para seus perfis.

| 👤 Nome | 🖼️ Foto | :octocat: GitHub | 💼 LinkedIn | 📤 Gmail |
|---------|----------|-----------------|-------------|-----------|
| Livia Duarte Silva | <div align="center"><img alt="image" src="https://github.com/user-attachments/assets/9973ca55-6298-4c98-bddc-948f47f28809" width="45px" height="45px"></div> | <div align="center"><a href="https://github.com/Livia834"><img src="https://joaopauloaramuni.github.io/image/github6.png" width="50px" height="50px"></a></div> | <div align="center"><a href="https://www.linkedin.com/in/livia-silva-3525232b6"><img src="https://joaopauloaramuni.github.io/image/linkedin2.png" width="50px" height="50px"></a></div> | <div align="center"><a href="mailto:liviadsilva2007@gmail.com"><img src="https://joaopauloaramuni.github.io/image/gmail3.png" width="50px" height="50px"></a></div> |

---

## 🤝 Contribuição
Guia para contribuições ao projeto.

1. Faça um `fork` do projeto.
2. Crie uma branch para sua feature (`git checkout -b feature/minha-feature`).
3. Commit suas mudanças (`git commit -m 'feat: Adiciona nova funcionalidade X'`). **(Utilize [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/))**
4. Faça o `push` para a branch (`git push origin feature/minha-feature`).
5. Abra um **Pull Request (PR)**.

> [!IMPORTANT]
> 📝 **Regras:** Por favor, verifique o arquivo [`CONTRIBUTING.md`](./CONTRIBUTING.md) para detalhes sobre nosso guia de estilo de código e o processo de submissão de PRs.

---

## 🙏 Agradecimentos
Em ambiente acadêmico, citar fontes e inspirações é crucial (integridade acadêmica). Em ambiente profissional, mostra humildade e conexão com a comunidade.

Gostaria de agradecer aos seguintes canais e pessoas que foram fundamentais para o desenvolvimento deste projeto:

* [**Engenharia de Software PUC Minas**](https://www.instagram.com/engsoftwarepucminas/) - Pelo apoio institucional, estrutura acadêmica e fomento à inovação e boas práticas de engenharia.
* [**Prof. Dr. João Paulo Aramuni**](https://github.com/joaopauloaramuni) - Pelos valiosos ensinamentos sobre **Arquitetura de Software** e **Padrões de Projeto**.
* [**Fernanda Kipper**](https://www.instagram.com/kipper.dev/) - Pelos valiosos ensinamentos em **Desenvolvimento Web**, **DevOps** e melhores práticas em **Front-end**.
* [**Rodrigo Branas**](https://branas.io/) - Pela didática excepcional em **Clean Architecture** e **Clean Code**.
* [**Código Fonte TV**](https://codigofonte.tv/) - Pelo vasto conteúdo e cobertura de notícias, tutoriais e apoio à comunidade de **Desenvolvimento Web**.

---

## 📄 Licença

Este projeto é distribuído sob a **[Licença MIT](https://github.com/joaopauloaramuni/laboratorio-de-desenvolvimento-de-software/blob/main/LICENSE)**.

---
````[cite: 2]
