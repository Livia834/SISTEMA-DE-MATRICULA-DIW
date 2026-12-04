let alunoAtual = null;
let periodoAberto = true;
let filtroModalidade = 'todas';
let disciplinasCursoCache = [];
let idsMatriculadosCache = [];
let matriculasAtuaisCache = [];
let cobrancaAtualAluno = null;

const VALOR_POR_CREDITO = 65.0;
const LIMITE_OBRIGATORIAS = 4;
const LIMITE_OPTATIVAS = 2;

async function initAluno(perfil) {
  alunoAtual = perfil;
  atualizarBadgeCurso();

  if (!alunoAtual.curso_id) {
    await prepararSelecaoCurso();
  }

  document.getElementById('btnConfirmarNotificar').addEventListener('click', notificarSistemaCobranca);

  document.querySelectorAll('[data-filtro]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-filtro]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filtroModalidade = btn.dataset.filtro;
      renderizarTabelaDisponiveis();
    });
  });

  await carregarPainelAluno();
}

function atualizarBadgeCurso() {
  const badgeCurso = document.getElementById('alunoCursoBadge');
  if (alunoAtual.cursos?.nome) {
    badgeCurso.textContent = `Curso: ${alunoAtual.cursos.nome}`;
    badgeCurso.className = 'badge bg-dark';
  } else {
    badgeCurso.textContent = 'Curso não vinculado';
    badgeCurso.className = 'badge bg-warning text-dark';
  }
}

async function prepararSelecaoCurso() {
  const box = document.getElementById('alertaSemCurso');
  const select = document.getElementById('selectVincularCurso');
  const btnSalvar = document.getElementById('btnSalvarCursoAluno');

  const { data: cursos } = await supabaseClient.from('cursos').select('id, nome').order('nome');
  if (!cursos || cursos.length === 0) return;

  select.innerHTML = cursos.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.nome)}</option>`).join('');
  box.classList.remove('d-none');

  btnSalvar.onclick = async () => {
    const novoCursoId = select.value;
    const nomeCurso = select.options[select.selectedIndex]?.text || '';
    const { error } = await supabaseClient
      .from('perfis')
      .update({ curso_id: novoCursoId })
      .eq('id', alunoAtual.id);

    if (error) return showAlert('Erro ao vincular curso: ' + error.message);

    alunoAtual.curso_id = novoCursoId;
    alunoAtual.cursos = { nome: nomeCurso };
    atualizarBadgeCurso();
    box.classList.add('d-none');
    showAlert(`Curso "${nomeCurso}" vinculado com sucesso!`, 'success');
    await carregarPainelAluno();
  };
}

async function carregarStatusCobrancaAluno(semestreRef = SEMESTRE_ATUAL) {
  const box = document.getElementById('boxCobrancaAluno');
  const badge = document.getElementById('statusCobrancaAlunoBadge');
  const conteudo = document.getElementById('conteudoCobrancaAluno');
  const semestreAlvo = semestreRef || SEMESTRE_ATUAL;

  const { data: cobrancas } = await supabaseClient
    .from('notificacoes_cobranca')
    .select('*')
    .eq('aluno_id', alunoAtual.id)
    .order('enviado_em', { ascending: false })
    .limit(1);

  if (!cobrancas || cobrancas.length === 0) {
    cobrancaAtualAluno = null;
    box.classList.add('d-none');
    return;
  }

  const cob = cobrancas[0];
  cobrancaAtualAluno = cob;
  const status = (cob.status || 'AGUARDANDO_SECRETARIA').toUpperCase();
  box.classList.remove('d-none');

  if (status === 'ENVIADA_ALUNO') {
    badge.textContent = 'Pendente de Pagamento • Cobrança Recebida';
    badge.className = 'badge bg-warning text-dark';
    const valorFmt = Number(cob.valor_total || (cob.total_creditos * VALOR_POR_CREDITO)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const vencFmt = formatDateBr(cob.vencimento);

    conteudo.innerHTML = `
      <div class="alert alert-info py-2 px-3 small mb-3">
        <strong>Nova notificação de cobrança:</strong> A Secretaria Acadêmica enviou sua cobrança referente ao semestre <strong>${escapeHtml(cob.semestre)}</strong>. Status atual: <strong>Pendente</strong> (a confirmação de pagamento é feita exclusivamente pela Secretaria após o recebimento/PIX).
      </div>
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div class="small text-muted">Cobrança emitida pela Secretaria Acadêmica (${Number(cob.total_disciplinas)} disciplinas • ${Number(cob.total_creditos)} créditos)</div>
          <div class="fs-5 fw-bold mt-1">${escapeHtml(valorFmt)} <span class="fs-6 fw-normal text-muted">• Vencimento: ${escapeHtml(vencFmt)}</span></div>
          ${cob.observacao ? `<div class="small text-muted mt-1">Detalhes: ${escapeHtml(cob.observacao)}</div>` : ''}
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnAbrirBoletoAluno">Baixar Boleto (PDF)</button>
      </div>
    `;

    document.getElementById('btnAbrirBoletoAluno').onclick = () => abrirModalBoletoAluno(cob);
  } else if (status === 'PAGA') {
    badge.textContent = 'Pago';
    badge.className = 'badge bg-success';
    const valorFmt = Number(cob.valor_total || (cob.total_creditos * VALOR_POR_CREDITO)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    conteudo.innerHTML = `
      <div class="d-flex justify-content-between align-items-center">
        <div>
          <span class="fw-semibold text-success">Mensalidade semestral quitada (${escapeHtml(valorFmt)}).</span>
          <small class="text-muted d-block">Matrícula financeira regularizada para o semestre ${escapeHtml(cob.semestre)}.</small>
        </div>
        <span class="badge bg-success-subtle text-success border border-success-subtle">Quitado</span>
      </div>
    `;
  } else if (status === 'GRADE_ALTERADA') {
    badge.textContent = 'Grade Alterada • Reenvio Necessário';
    badge.className = 'badge bg-info text-dark';
    conteudo.innerHTML = `
      <div class="small text-muted">
        Sua grade foi modificada (${Number(cob.total_disciplinas)} disciplinas, ${Number(cob.total_creditos)} créditos). Clique em <strong>"Atualizar &amp; Reenviar Cobrança"</strong> para notificar a Secretaria Acadêmica com a grade atualizada.
      </div>
    `;
  } else {
    badge.textContent = 'Notificado • Aguardando Secretaria';
    badge.className = 'badge bg-warning text-dark';
    conteudo.innerHTML = `
      <div class="small text-muted">
        Seu currículo finalizado (${Number(cob.total_disciplinas)} disciplinas, ${Number(cob.total_creditos)} créditos) foi enviado à Secretaria Acadêmica em
        <strong>${escapeHtml(new Date(cob.enviado_em).toLocaleString('pt-BR'))}</strong>. Caso altere alguma disciplina antes do pagamento, a fatura será atualizada.
      </div>
    `;
  }
}

async function carregarPainelAluno() {
  const periodo = await obterPeriodoVigente();
  const semestreVig = periodo.semestre || SEMESTRE_ATUAL;
  periodoAberto = isPeriodoDentroDasDatas(periodo);

  const badge = document.getElementById('alunoPeriodoBadge');
  const datasEl = document.getElementById('alunoPeriodoDatas');
  if (datasEl) {
    datasEl.textContent = '';
  }

  badge.textContent = periodoAberto
    ? `Período Aberto (${periodo.semestre || SEMESTRE_ATUAL})`
    : `Período Encerrado (${periodo.semestre || SEMESTRE_ATUAL})`;
  badge.className = `badge px-3 py-2 ${periodoAberto ? 'bg-success' : 'bg-danger'}`;

  await carregarStatusCobrancaAluno(semestreVig);

  const { data: minhas, error: errMinhas } = await supabaseClient
    .from('matriculas')
    .select('*, disciplinas(*)')
    .eq('aluno_id', alunoAtual.id);

  if (errMinhas) showAlert('Erro ao carregar suas matrículas: ' + errMinhas.message);

  const listaMinhas = minhas || [];
  matriculasAtuaisCache = listaMinhas;

  const qtdObrig = listaMinhas.filter(m => (m.tipo || '').toUpperCase() === 'OBRIGATORIA').length;
  const qtdOpt = listaMinhas.filter(m => (m.tipo || '').toUpperCase() === 'OPTATIVA').length;
  const totalCreditos = listaMinhas.reduce((acc, m) => acc + Number(m.disciplinas?.creditos || 0), 0);

  document.getElementById('countObrigatorias').textContent = qtdObrig;
  document.getElementById('countOptativas').textContent = qtdOpt;
  document.getElementById('resumoCreditosAluno').textContent = `${totalCreditos} créditos selecionados`;

  const badgeStatusObrig = document.getElementById('badgeStatusObrig');
  const badgeStatusOpt = document.getElementById('badgeStatusOpt');
  const btnFinalizar = document.getElementById('btnConfirmarNotificar');
  const hintFinalizar = document.getElementById('hintFinalizar');

  if (qtdObrig === LIMITE_OBRIGATORIAS) {
    badgeStatusObrig.textContent = 'Completo';
    badgeStatusObrig.className = 'badge bg-success-subtle text-success';
  } else {
    badgeStatusObrig.textContent = `Faltam ${LIMITE_OBRIGATORIAS - qtdObrig}`;
    badgeStatusObrig.className = 'badge bg-warning-subtle text-warning-emphasis';
  }

  if (qtdOpt === LIMITE_OPTATIVAS) {
    badgeStatusOpt.textContent = 'Completo';
    badgeStatusOpt.className = 'badge bg-success-subtle text-success';
  } else {
    badgeStatusOpt.textContent = `Faltam ${LIMITE_OPTATIVAS - qtdOpt}`;
    badgeStatusOpt.className = 'badge bg-warning-subtle text-warning-emphasis';
  }

  const cobrancaPaga = cobrancaAtualAluno && (cobrancaAtualAluno.status || '').toUpperCase() === 'PAGA';

  if (cobrancaPaga) {
    btnFinalizar.disabled = true;
    btnFinalizar.textContent = 'Currículo Quitado';
    hintFinalizar.textContent = 'Matrícula finalizada e paga neste semestre.';
    hintFinalizar.className = 'text-success fw-medium';
  } else if (qtdObrig === LIMITE_OBRIGATORIAS && qtdOpt === LIMITE_OPTATIVAS) {
    btnFinalizar.disabled = !periodoAberto;
    btnFinalizar.textContent = cobrancaAtualAluno
      ? 'Atualizar & Reenviar Cobrança'
      : 'Finalizar Currículo & Notificar Cobrança';
    hintFinalizar.textContent = cobrancaAtualAluno
      ? 'Notificação já enviada. Clique apenas se alterou sua grade.'
      : 'Grade completa (4 obrigatórias + 2 optativas). Pronto para finalizar!';
    hintFinalizar.className = 'text-success fw-medium';
  } else {
    btnFinalizar.disabled = true;
    btnFinalizar.textContent = 'Finalizar Currículo & Notificar Cobrança';
    const pendencias = [];
    if (qtdObrig < LIMITE_OBRIGATORIAS) pendencias.push(`${LIMITE_OBRIGATORIAS - qtdObrig} obrigatória(s)`);
    if (qtdOpt < LIMITE_OPTATIVAS) pendencias.push(`${LIMITE_OPTATIVAS - qtdOpt} optativa(s)`);
    hintFinalizar.textContent = `Adicione ${pendencias.join(' e ')} para finalizar.`;
    hintFinalizar.className = 'text-muted';
  }

  idsMatriculadosCache = listaMinhas.map(m => m.disciplina_id);

  document.getElementById('tabelaMinhasMatriculas').innerHTML = listaMinhas.length > 0
    ? listaMinhas.map(m => {
        const statusDisc = (m.disciplinas?.status || 'ABERTA').toUpperCase();
        const aprovada = ['ATIVA', 'APROVADA', 'CONFIRMADA'].includes(statusDisc);
        const corStatus = aprovada
          ? 'bg-success'
          : statusDisc === 'CANCELADA'
            ? 'bg-danger'
            : 'bg-warning text-dark';

        const ehObrig = (m.tipo || '').toUpperCase() === 'OBRIGATORIA';

        return `
          <tr>
            <td><strong>${escapeHtml(m.disciplinas?.codigo || '-')}</strong></td>
            <td>${escapeHtml(m.disciplinas?.nome || '-')}</td>
            <td>
              <span class="badge ${ehObrig ? 'bg-primary' : 'bg-secondary'}">
                ${ehObrig ? 'Obrigatória (1ª Opção)' : 'Optativa (Alternativa)'}
              </span>
            </td>
            <td>${Number(m.disciplinas?.creditos || 0)} créditos</td>
            <td><span class="badge ${corStatus}">${aprovada ? 'TURMA ATIVA' : escapeHtml(statusDisc)}</span></td>
            <td class="text-end">
              ${periodoAberto && !cobrancaPaga
                ? `<button type="button" class="btn btn-outline-danger btn-sm btn-cancelar-mat" data-matricula-id="${escapeHtml(m.id)}">Cancelar Matrícula</button>`
                : '<span class="text-muted small">Bloqueado</span>'}
            </td>
          </tr>
        `;
      }).join('')
    : `<tr><td colspan="6" class="text-muted text-center py-4">Você ainda não adicionou nenhuma disciplina neste semestre.</td></tr>`;

  document.querySelectorAll('.btn-cancelar-mat').forEach(btn => {
    btn.addEventListener('click', () => cancelarMatricula(btn.dataset.matriculaId));
  });

  let queryDisc = supabaseClient
    .from('disciplinas')
    .select('*, cursos(nome), perfis(nome), matriculas(id, semestre)')
    .order('tipo', { ascending: true })
    .order('codigo', { ascending: true });

  if (alunoAtual.curso_id) {
    queryDisc = queryDisc.eq('curso_id', alunoAtual.curso_id);
  }

  const { data: disponiveis, error: errDisp } = await queryDisc;
  if (errDisp) {
    showAlert('Erro ao carregar grade curricular: ' + errDisp.message);
    return;
  }

  disciplinasCursoCache = disponiveis || [];
  renderizarTabelaDisponiveis();
}

function renderizarTabelaDisponiveis() {
  const tbody = document.getElementById('tabelaDisciplinasDisponiveis');

  if (!alunoAtual.curso_id) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">Selecione seu curso acima para visualizar as disciplinas disponíveis.</td></tr>`;
    return;
  }

  const filtradas = disciplinasCursoCache.filter(d => {
    if (filtroModalidade === 'todas') return true;
    return (d.tipo || 'OBRIGATORIA').toUpperCase() === filtroModalidade;
  });

  if (filtradas.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-muted text-center py-4">Nenhuma disciplina encontrada para este filtro.</td></tr>`;
    return;
  }

  const qtdObrig = matriculasAtuaisCache.filter(m => (m.tipo || '').toUpperCase() === 'OBRIGATORIA').length;
  const qtdOpt = matriculasAtuaisCache.filter(m => (m.tipo || '').toUpperCase() === 'OPTATIVA').length;
  const cobrancaPaga = cobrancaAtualAluno && (cobrancaAtualAluno.status || '').toUpperCase() === 'PAGA';

  tbody.innerHTML = filtradas.map(d => {
    const jaMatriculado = idsMatriculadosCache.includes(d.id);
    const totalInscritos = d.matriculas ? d.matriculas.filter(m => !m.semestre || m.semestre === semestreVig).length : 0;
    const maxAlunos = 60;
    const lotada = totalInscritos >= maxAlunos;
    const statusDisc = (d.status || 'ABERTA').toUpperCase();
    const modalidade = (d.tipo || 'OBRIGATORIA').toUpperCase();
    const ehObrig = modalidade === 'OBRIGATORIA';
    const limiteModalidadeAtingido = ehObrig
      ? qtdObrig >= LIMITE_OBRIGATORIAS
      : qtdOpt >= LIMITE_OPTATIVAS;

    let acoesHtml = '';
    if (jaMatriculado) {
      acoesHtml = `<span class="badge bg-success badge-acao">✓ Adicionada</span>`;
    } else if (lotada || !periodoAberto || cobrancaPaga || statusDisc === 'CANCELADA' || statusDisc === 'FECHADA') {
      acoesHtml = `<span class="badge bg-danger badge-acao">Turma Fechada</span>`;
    } else if (limiteModalidadeAtingido) {
      acoesHtml = `<span class="badge bg-secondary badge-acao">Limite ${ehObrig ? '4/4' : '2/2'}</span>`;
    } else {
      acoesHtml = `
        <button
          type="button"
          class="btn ${ehObrig ? 'btn-primary' : 'btn-outline-primary'} btn-sm btn-matricular"
          data-disciplina-id="${escapeHtml(d.id)}"
          data-tipo="${escapeHtml(modalidade)}">
          + Adicionar (${ehObrig ? 'Obrigatória' : 'Optativa'})
        </button>
      `;
    }

    const vagasTexto = lotada
      ? `<span class="badge bg-danger-subtle text-danger border border-danger-subtle">${totalInscritos} / ${maxAlunos} (Lotada)</span>`
      : `<span class="fw-semibold">${totalInscritos}</span> <span class="text-muted">/ ${maxAlunos}</span>`;

    return `
      <tr>
        <td><strong>${escapeHtml(d.codigo)}</strong></td>
        <td>${escapeHtml(d.nome)}</td>
        <td>
          <span class="badge ${ehObrig ? 'bg-primary-subtle text-primary border border-primary-subtle' : 'bg-secondary-subtle text-secondary-emphasis border border-secondary-subtle'}">
            ${ehObrig ? 'Obrigatória' : 'Optativa'}
          </span>
        </td>
        <td>${escapeHtml(d.perfis?.nome || '-')}</td>
        <td>${Number(d.creditos || 0)} créd.</td>
        <td>${vagasTexto}</td>
        <td class="text-end">${acoesHtml}</td>
      </tr>
    `;
  }).join('');

  document.querySelectorAll('.btn-matricular').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = 'Adicionando...';
      await realizarMatricula(btn.dataset.disciplinaId, btn.dataset.tipo);
    });
  });
}

async function realizarMatricula(disciplinaId, tipo) {
  const modalidade = (tipo || 'OBRIGATORIA').toUpperCase();
  const cobrancaPaga = cobrancaAtualAluno && (cobrancaAtualAluno.status || '').toUpperCase() === 'PAGA';

  const periodoFresh = await obterPeriodoVigente();
  periodoAberto = isPeriodoDentroDasDatas(periodoFresh);
  const semestreVig = periodoFresh.semestre || SEMESTRE_ATUAL;

  if (!periodoAberto) {
    showAlert('O período de matrículas está encerrado.');
    return carregarPainelAluno();
  }

  if (cobrancaPaga) {
    showAlert('Sua matrícula financeira já foi quitada neste semestre.');
    return carregarPainelAluno();
  }

  // Reconsulta matriculas atuais do aluno no banco para evitar duplicidade ou ultrapassar limites
  const { data: minhasFresh, error: errMinhasFresh } = await supabaseClient
    .from('matriculas')
    .select('id, disciplina_id, tipo')
    .eq('aluno_id', alunoAtual.id)
    .eq('semestre', semestreVig);

  if (errMinhasFresh) {
    showAlert('Erro ao validar matrículas atuais: ' + errMinhasFresh.message);
    return carregarPainelAluno();
  }

  const listaFresh = minhasFresh || [];
  if (listaFresh.some(m => m.disciplina_id === disciplinaId)) {
    showAlert('Você já está matriculado nesta disciplina.');
    return carregarPainelAluno();
  }

  const qtdObrigAtual = listaFresh.filter(m => (m.tipo || '').toUpperCase() === 'OBRIGATORIA').length;
  const qtdOptAtual = listaFresh.filter(m => (m.tipo || '').toUpperCase() === 'OPTATIVA').length;

  if (modalidade === 'OBRIGATORIA' && qtdObrigAtual >= LIMITE_OBRIGATORIAS) {
    showAlert(`Você já atingiu o limite de ${LIMITE_OBRIGATORIAS} disciplinas obrigatórias (1ª opção).`);
    return carregarPainelAluno();
  }

  if (modalidade === 'OPTATIVA' && qtdOptAtual >= LIMITE_OPTATIVAS) {
    showAlert(`Você já atingiu o limite de ${LIMITE_OPTATIVAS} disciplinas optativas (alternativas).`);
    return carregarPainelAluno();
  }

  // Consulta dados atualizados da disciplina e contagem real de inscritos no banco
  const { data: discFresh, error: errDiscFresh } = await supabaseClient
    .from('disciplinas')
    .select('id, status, max_alunos, curso_id')
    .eq('id', disciplinaId)
    .single();

  if (errDiscFresh || !discFresh) {
    showAlert('Disciplina não encontrada.');
    return carregarPainelAluno();
  }

  if (alunoAtual.curso_id && discFresh.curso_id && discFresh.curso_id !== alunoAtual.curso_id) {
    showAlert('Esta disciplina não pertence ao curso vinculado ao seu perfil.');
    return carregarPainelAluno();
  }

  const statusDisc = (discFresh.status || 'ABERTA').toUpperCase();
  const maxAlunos = 60;

  if (statusDisc === 'CANCELADA' || statusDisc === 'FECHADA') {
    showAlert('Esta disciplina não aceita mais matrículas (turma fechada ou cancelada).');
    return carregarPainelAluno();
  }

  let totalInscritosAtual;
  try {
    totalInscritosAtual = await obterContagemAtualMatriculas(disciplinaId, semestreVig);
  } catch (errCont) {
    showAlert(errCont.message);
    return carregarPainelAluno();
  }

  if (totalInscritosAtual >= maxAlunos) {
    showAlert(`As inscrições para esta disciplina foram encerradas: limite máximo de ${maxAlunos} alunos atingido.`);
    return carregarPainelAluno();
  }

  const { data: inserida, error } = await supabaseClient
    .from('matriculas')
    .insert({
      aluno_id: alunoAtual.id,
      disciplina_id: disciplinaId,
      tipo: modalidade,
      semestre: semestreVig,
      status: 'INSCRITO'
    })
    .select('id')
    .single();

  if (error) {
    showAlert(error.message);
    return carregarPainelAluno();
  }

  // Verificacao pos-insercao para mitigar condicao de corrida quando 2 alunos entram no mesmo segundo
  let contagemPosInsert;
  try {
    contagemPosInsert = await obterContagemAtualMatriculas(disciplinaId, semestreVig);
  } catch (errPos) {
    contagemPosInsert = totalInscritosAtual + 1;
  }

  if (contagemPosInsert > maxAlunos && inserida?.id) {
    await supabaseClient.from('matriculas').delete().eq('id', inserida.id);
    showAlert(`Vaga esgotada durante o processamento: limite máximo de ${maxAlunos} alunos atingido.`);
    return carregarPainelAluno();
  }

  await sincronizarCobrancaSeExistir(semestreVig);

  showAlert('Disciplina adicionada à sua grade com sucesso!', 'success');
  await carregarPainelAluno();
}

async function cancelarMatricula(matriculaId) {
  const periodoFresh = await obterPeriodoVigente();
  periodoAberto = isPeriodoDentroDasDatas(periodoFresh);
  if (!periodoAberto) return showAlert('Não é possível remover disciplinas fora do período de matrículas.');

  const { error } = await supabaseClient.from('matriculas').delete().eq('id', matriculaId);
  if (error) return showAlert('Erro ao remover disciplina: ' + error.message);

  if (cobrancaAtualAluno && (cobrancaAtualAluno.status || '').toUpperCase() !== 'PAGA') {
    const semestreVig = periodoFresh.semestre || SEMESTRE_ATUAL;
    const { data: minhasAtualizadas } = await supabaseClient
      .from('matriculas')
      .select('*, disciplinas(codigo, nome, creditos, tipo)')
      .eq('aluno_id', alunoAtual.id)
      .eq('semestre', semestreVig);

    const lista = minhasAtualizadas || [];
    if (lista.length === 0) {
      await supabaseClient.from('notificacoes_cobranca').delete().eq('id', cobrancaAtualAluno.id);
      cobrancaAtualAluno = null;
    } else {
      const totalDisciplinas = lista.length;
      const totalCreditos = lista.reduce((acc, item) => acc + Number(item.disciplinas?.creditos || 0), 0);
      const valorEstimado = totalCreditos * VALOR_POR_CREDITO;
      const payloadResumo = lista.map(m => ({
        codigo: m.disciplinas?.codigo,
        nome: m.disciplinas?.nome,
        modalidade: m.tipo,
        creditos: m.disciplinas?.creditos
      }));

      await supabaseClient
        .from('notificacoes_cobranca')
        .update({
          total_disciplinas: totalDisciplinas,
          total_creditos: totalCreditos,
          valor_total: valorEstimado,
          status: 'GRADE_ALTERADA',
          payload: payloadResumo
        })
        .eq('id', cobrancaAtualAluno.id);
    }
  }

  showAlert('Disciplina removida da sua grade.', 'warning');
  await carregarPainelAluno();
}

async function sincronizarCobrancaSeExistir(semestreRef = SEMESTRE_ATUAL) {
  if (!cobrancaAtualAluno || (cobrancaAtualAluno.status || '').toUpperCase() === 'PAGA') return;
  const semestreAlvo = semestreRef || SEMESTRE_ATUAL;

  const { data: minhas } = await supabaseClient
    .from('matriculas')
    .select('*, disciplinas(codigo, nome, creditos, tipo)')
    .eq('aluno_id', alunoAtual.id)
    .eq('semestre', semestreAlvo);

  const lista = minhas || [];
  const qtdObrig = lista.filter(m => (m.tipo || '').toUpperCase() === 'OBRIGATORIA').length;
  const qtdOpt = lista.filter(m => (m.tipo || '').toUpperCase() === 'OPTATIVA').length;

  if (qtdObrig !== LIMITE_OBRIGATORIAS || qtdOpt !== LIMITE_OPTATIVAS) {
    await supabaseClient.from('notificacoes_cobranca').delete().eq('id', cobrancaAtualAluno.id);
    cobrancaAtualAluno = null;
    return;
  }

  const totalDisciplinas = lista.length;
  const totalCreditos = lista.reduce((acc, item) => acc + Number(item.disciplinas?.creditos || 0), 0);
  const valorEstimado = totalCreditos * VALOR_POR_CREDITO;
  const payloadResumo = lista.map(m => ({
    codigo: m.disciplinas?.codigo,
    nome: m.disciplinas?.nome,
    modalidade: m.tipo,
    creditos: m.disciplinas?.creditos
  }));

  await supabaseClient
    .from('notificacoes_cobranca')
    .update({
      total_disciplinas: totalDisciplinas,
      total_creditos: totalCreditos,
      valor_total: valorEstimado,
      status: 'AGUARDANDO_SECRETARIA',
      payload: payloadResumo,
      enviado_em: new Date().toISOString()
    })
    .eq('id', cobrancaAtualAluno.id);
}

async function notificarSistemaCobranca() {
  const btn = document.getElementById('btnConfirmarNotificar');
  btn.disabled = true;
  btn.textContent = 'Notificando secretaria...';

  try {
    const periodoFresh = await obterPeriodoVigente();
    const semestreVig = periodoFresh.semestre || SEMESTRE_ATUAL;

    const { data: minhas, error: errMinhas } = await supabaseClient
      .from('matriculas')
      .select('*, disciplinas(codigo, nome, creditos, tipo)')
      .eq('aluno_id', alunoAtual.id)
      .eq('semestre', semestreVig);

    if (errMinhas) {
      showAlert('Erro ao validar matrículas: ' + errMinhas.message);
      return;
    }

    const lista = minhas || [];
    const qtdObrig = lista.filter(m => (m.tipo || '').toUpperCase() === 'OBRIGATORIA').length;
    const qtdOpt = lista.filter(m => (m.tipo || '').toUpperCase() === 'OPTATIVA').length;

    if (qtdObrig !== LIMITE_OBRIGATORIAS || qtdOpt !== LIMITE_OPTATIVAS) {
      showAlert(`Para finalizar, é obrigatório ter exatamente ${LIMITE_OBRIGATORIAS} obrigatórias e ${LIMITE_OPTATIVAS} optativas (atual: ${qtdObrig} obrig. e ${qtdOpt} opt.).`);
      return;
    }

    const totalDisciplinas = lista.length;
    const totalCreditos = lista.reduce((acc, item) => acc + Number(item.disciplinas?.creditos || 0), 0);
    const valorEstimado = totalCreditos * VALOR_POR_CREDITO;
    const payloadResumo = lista.map(m => ({
      codigo: m.disciplinas?.codigo,
      nome: m.disciplinas?.nome,
      modalidade: m.tipo,
      creditos: m.disciplinas?.creditos
    }));

    const { error } = await supabaseClient
      .from('notificacoes_cobranca')
      .upsert(
        {
          aluno_id: alunoAtual.id,
          semestre: semestreVig,
          total_disciplinas: totalDisciplinas,
          total_creditos: totalCreditos,
          valor_total: valorEstimado,
          status: 'AGUARDANDO_SECRETARIA',
          payload: payloadResumo,
          enviado_em: new Date().toISOString()
        },
        { onConflict: 'aluno_id,semestre' }
      );

    if (error) {
      showAlert('Erro ao notificar cobrança: ' + error.message);
      return;
    }

    showAlert(
      `Currículo finalizado! A Secretaria foi notificada (${totalDisciplinas} disciplinas • ${totalCreditos} créditos) para emitir sua cobrança.`,
      'success'
    );
  } finally {
    await carregarPainelAluno();
  }
}


function gerarLinhaDigitavelBoleto(cob) {
  const baseNum = String(cob.id || '00000000').replace(/[^0-9a-zA-Z]/g, '').toUpperCase().padEnd(16, '0').slice(0, 16);
  const valorCentavos = Math.round(Number(cob.valor_total || (cob.total_creditos * VALOR_POR_CREDITO)) * 100);
  const vStr = String(valorCentavos).padStart(10, '0').slice(-10);
  return `34191.${baseNum.slice(0,5)} ${baseNum.slice(5,10)}.${baseNum.slice(10,16)} 1 987600${vStr}`;
}

function abrirModalBoletoAluno(cob) {
  const valorNum = Number(cob.valor_total || (cob.total_creditos * VALOR_POR_CREDITO));
  const valorFmt = valorNum.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const vencFmt = formatDateBr(cob.vencimento);
  const linhaDigitavel = gerarLinhaDigitavelBoleto(cob);
  const itens = Array.isArray(cob.payload) ? cob.payload : [];

  const disciplinasHtml = itens.length > 0
    ? `<ul class="list-group list-group-flush mb-3">
        ${itens.map(item => `
          <li class="list-group-item d-flex justify-content-between align-items-center py-2">
            <div>
              <strong>${escapeHtml(item.codigo || '')}</strong> — ${escapeHtml(item.nome || '')}
              <span class="badge bg-light text-dark border ms-2">${escapeHtml(item.modalidade || '')}</span>
            </div>
            <span class="small text-muted">${Number(item.creditos || 0)} créd.</span>
          </li>
        `).join('')}
       </ul>`
    : `<p class="small text-muted mb-3">${Number(cob.total_disciplinas || 0)} disciplinas • ${Number(cob.total_creditos || 0)} créditos</p>`;

  document.getElementById('conteudoModalBoleto').innerHTML = `
    <div class="boleto-box">
      <div class="d-flex flex-wrap justify-content-between align-items-start border-bottom pb-3 mb-3 gap-2">
        <div>
          <span class="badge bg-dark mb-1">BOLETO DE COBRANÇA ACADÊMICA</span>
          <h5 class="fw-bold mb-0">UniSys Matrículas — Semestre ${escapeHtml(cob.semestre || SEMESTRE_ATUAL)}</h5>
          <small class="text-muted">Beneficiário: Instituição Universitária UniSys • Situação: <strong>Pendente</strong></small>
        </div>
        <div class="text-md-end">
          <div class="small text-muted">Valor do Documento</div>
          <div class="fs-4 fw-bold text-dark">${escapeHtml(valorFmt)}</div>
          <div class="small text-danger fw-semibold">Vencimento: ${escapeHtml(vencFmt)}</div>
        </div>
      </div>

      <div class="row g-2 mb-3 small">
        <div class="col-sm-6">
          <div class="text-muted">Pagador (Aluno)</div>
          <div class="fw-semibold">${escapeHtml(alunoAtual?.nome || 'Aluno')} (${escapeHtml(alunoAtual?.registro_academico || '-')})</div>
        </div>
        <div class="col-sm-6">
          <div class="text-muted">Descrição / Observação</div>
          <div class="fw-semibold">${escapeHtml(cob.observacao || `Mensalidade Semestral ${cob.semestre || SEMESTRE_ATUAL}`)}</div>
        </div>
      </div>

      <div class="mb-3">
        <div class="small fw-semibold text-muted mb-1">Disciplinas Incluídas na Cobrança</div>
        ${disciplinasHtml}
      </div>

      <div>
        <div class="small fw-semibold text-muted mb-1">Linha Digitável</div>
        <div class="boleto-linha-digitavel">${escapeHtml(linhaDigitavel)}</div>
      </div>
    </div>
  `;

  const btnPdf = document.getElementById('btnBaixarBoletoPdf');
  btnPdf.onclick = () => {
    window.print();
  };

  new bootstrap.Modal(document.getElementById('modalBoletoAluno')).show();
}
