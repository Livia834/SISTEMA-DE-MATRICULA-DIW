
function calcularProximoSemestre(semestreAtual) {
  if (!semestreAtual) return '2026/2';
  const partes = String(semestreAtual).trim().split('/');
  if (partes.length === 2) {
    const ano = parseInt(partes[0], 10);
    const num = parseInt(partes[1], 10);
    if (!Number.isNaN(ano) && !Number.isNaN(num)) {
      return num === 1 ? `${ano}/2` : `${ano + 1}/1`;
    }
  }
  return `${semestreAtual} - Novo`;
}

let periodoAtualObj = null;
let disciplinasCacheSec = [];
let usuariosCacheSec = [];
let cursosCacheSec = [];
const VALOR_CREDITO_SEC = 65.0;

async function initSecretaria() {
  await carregarDadosSecretaria();

  document.getElementById('btnAbrirNovoCurso').addEventListener('click', () => {
    document.getElementById('formNovoCurso').reset();
    new bootstrap.Modal(document.getElementById('modalCurso')).show();
  });

  document.getElementById('btnAbrirNovaDisciplina').addEventListener('click', () => abrirModalDisciplina());
  document.getElementById('btnAbrirNovoUsuario').addEventListener('click', () => abrirModalUsuario());

  document.getElementById('usrTipo').addEventListener('change', (e) => {
    const ehAluno = e.target.value === 'aluno';
    document.getElementById('groupUsrCurso').classList.toggle('d-none', !ehAluno);
    document.getElementById('usrCurso').required = ehAluno;
  });

  document.getElementById('formNovoCurso').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nome = document.getElementById('cursoNome').value.trim();
    const total_creditos = parseInt(document.getElementById('cursoCreditos').value, 10);

    if (!nome) {
      return showAlert('Informe o nome do curso.');
    }
    if (Number.isNaN(total_creditos) || total_creditos < 1) {
      return showAlert('Informe um total de créditos válido (mínimo 1).');
    }

    const { error } = await supabaseClient.from('cursos').insert({ nome, total_creditos });
    if (error) return showAlert('Erro ao salvar curso: ' + error.message);

    bootstrap.Modal.getInstance(document.getElementById('modalCurso')).hide();
    e.target.reset();
    showAlert('Curso cadastrado com sucesso!', 'success');
    await carregarDadosSecretaria();
  });

  document.getElementById('formDisciplina').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('discId').value;
    const maxVagasInput = parseInt(document.getElementById('discMaxAlunos').value, 10);
    const creditosInput = parseInt(document.getElementById('discCreditos').value, 10);
    const codigoNormalizado = document.getElementById('discCodigo').value.trim().toUpperCase();
    const nomeNormalizado = document.getElementById('discNome').value.trim();
    const semestreNormalizado = document.getElementById('discSemestre').value.trim();

    if (!codigoNormalizado || !nomeNormalizado || !semestreNormalizado) {
      return showAlert('Preencha código, nome e semestre da disciplina.');
    }
    if (Number.isNaN(creditosInput) || creditosInput < 1) {
      return showAlert('O número de créditos deve ser maior ou igual a 1.');
    }
    if (Number.isNaN(maxVagasInput) || maxVagasInput < 1 || maxVagasInput > 60) {
      return showAlert('O limite máximo de alunos deve estar entre 3 e 60.');
    }

    const maxVagas = 60;

    // Impede duplicidade de codigo no mesmo curso e semestre
    const duplicada = disciplinasCacheSec.some(d =>
      d.id !== id &&
      (d.codigo || '').toUpperCase() === codigoNormalizado &&
      d.curso_id === document.getElementById('discCurso').value &&
      (d.semestre || '') === semestreNormalizado
    );
    if (duplicada) {
      return showAlert(`Já existe uma disciplina com o código ${codigoNormalizado} neste curso e semestre.`);
    }

    // Ao editar, impede reduzir max_alunos abaixo da quantidade atual de inscritos
    if (id) {
      const atual = disciplinasCacheSec.find(d => d.id === id);
      const inscritosAtuais = atual?.matriculas ? atual.matriculas.length : 0;
      if (maxVagas < inscritosAtuais) {
        return showAlert(`Não é possível definir o limite para ${maxVagas} vagas pois já existem ${inscritosAtuais} aluno(s) matriculado(s).`);
      }
    }

    const payload = {
      codigo: codigoNormalizado,
      nome: nomeNormalizado,
      curso_id: document.getElementById('discCurso').value,
      tipo: document.getElementById('discTipo').value,
      professor_id: document.getElementById('discProfessor').value,
      creditos: creditosInput,
      max_alunos: maxVagas,
      semestre: semestreNormalizado
    };

    let error;
    if (id) {
      ({ error } = await supabaseClient.from('disciplinas').update(payload).eq('id', id));
    } else {
      payload.status = 'ABERTA';
      payload.min_alunos = 3;
      ({ error } = await supabaseClient.from('disciplinas').insert(payload));
    }

    if (error) return showAlert('Erro ao salvar disciplina: ' + error.message);

    bootstrap.Modal.getInstance(document.getElementById('modalDisciplina')).hide();
    e.target.reset();
    showAlert(id ? 'Disciplina atualizada com sucesso!' : 'Disciplina ofertada com sucesso!', 'success');
    await carregarDadosSecretaria();
  });

  document.getElementById('formUsuario').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('usrId').value;
    const tipo_usuario = document.getElementById('usrTipo').value;
    const nome = document.getElementById('usrNome').value.trim();
    const email = document.getElementById('usrEmail').value.trim();
    const registro_academico = document.getElementById('usrRegistro').value.trim();
    const curso_id = tipo_usuario === 'aluno' ? document.getElementById('usrCurso').value : null;
    const senha = document.getElementById('usrSenha').value;

    if (!nome || !email || !registro_academico) {
      return showAlert('Preencha nome, e-mail e registro acadêmico.');
    }
    if (tipo_usuario === 'aluno' && !curso_id) {
      return showAlert('Selecione um curso para o aluno.');
    }

    if (id) {
      const { error } = await supabaseClient
        .from('perfis')
        .update({ nome, email, tipo_usuario, registro_academico, curso_id })
        .eq('id', id);

      if (error) return showAlert('Erro ao atualizar usuário: ' + error.message);

      bootstrap.Modal.getInstance(document.getElementById('modalUsuario')).hide();
      showAlert('Dados do usuário atualizados com sucesso!', 'success');
      await carregarDadosSecretaria();
      return;
    }

    if (!senha || senha.length < 6) {
      return showAlert('Informe uma senha inicial de pelo menos 6 caracteres.');
    }

    const tempClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    const { data, error: signUpErr } = await tempClient.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          nome,
          tipo_usuario,
          registro_academico,
          curso_id
        }
      }
    });

    if (signUpErr || !data.user) {
      return showAlert('Erro ao criar login do usuário: ' + (signUpErr?.message || 'Falha no Auth'));
    }

    const { error: perfErr } = await supabaseClient
      .from('perfis')
      .upsert(
        {
          id: data.user.id,
          nome,
          email,
          tipo_usuario,
          registro_academico,
          curso_id
        },
        { onConflict: 'id' }
      );

    bootstrap.Modal.getInstance(document.getElementById('modalUsuario')).hide();
    e.target.reset();

    if (perfErr) {
      showAlert(
        'Conta criada no Auth. Como o perfil não pôde ser gravado diretamente agora (verifique confirmação de e-mail ou políticas RLS), ele será concluído no primeiro acesso.',
        'warning'
      );
    } else {
      showAlert(`${tipo_usuario === 'professor' ? 'Professor' : 'Aluno'} cadastrado com sucesso!`, 'success');
    }

    await carregarDadosSecretaria();
  });

  document.getElementById('formPeriodo').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      semestre: document.getElementById('perSemestre').value.trim(),
      data_inicio: document.getElementById('perInicio').value,
      data_fim: document.getElementById('perFim').value,
      ativo: document.getElementById('perAtivo').checked
    };

    if (!payload.semestre) {
      return showAlert('Informe o semestre letivo.');
    }



    let error;
    if (periodoAtualObj && periodoAtualObj.id) {
      ({ error } = await supabaseClient.from('periodos_matricula').update(payload).eq('id', periodoAtualObj.id));
    } else {
      ({ error } = await supabaseClient.from('periodos_matricula').insert(payload));
    }

    if (error) return showAlert('Erro ao salvar período: ' + error.message);

    bootstrap.Modal.getInstance(document.getElementById('modalPeriodo')).hide();
    showAlert('Período de matrículas atualizado!', 'success');
    await carregarDadosSecretaria();
  });

  document.getElementById('formEnviarCobranca').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (periodoAtualObj && periodoAtualObj.ativo === true) {
      return showAlert('O período de matrículas ainda está aberto. Encerre o período antes de emitir e enviar boletos aos alunos.', 'warning');
    }
    const cobId = document.getElementById('cobId').value;
    const valor_total = parseFloat(document.getElementById('cobValor').value);
    const vencimento = document.getElementById('cobVencimento').value;
    const observacao = document.getElementById('cobObservacao').value.trim();

    if (Number.isNaN(valor_total) || valor_total < 0) {
      return showAlert('Informe um valor válido para a cobrança.');
    }
    if (!vencimento) {
      return showAlert('Informe a data de vencimento da cobrança.');
    }

    const { error } = await supabaseClient
      .from('notificacoes_cobranca')
      .update({
        valor_total,
        vencimento,
        observacao,
        status: 'ENVIADA_ALUNO'
      })
      .eq('id', cobId);

    if (error) return showAlert('Erro ao enviar cobrança: ' + error.message);

    bootstrap.Modal.getInstance(document.getElementById('modalEnviarCobranca')).hide();
    showAlert('Cobrança emitida e enviada para o portal do aluno!', 'success');
    await carregarDadosSecretaria();
  });

  document.getElementById('btnIniciarPeriodo').addEventListener('click', async () => {
    const semestreAnterior = periodoAtualObj?.semestre || SEMESTRE_ATUAL;
    const jaEstavaEncerrado = !periodoAtualObj || periodoAtualObj.ativo !== true;
    const novoSemestre = jaEstavaEncerrado ? calcularProximoSemestre(semestreAnterior) : semestreAnterior;

    const msgConfirm = jaEstavaEncerrado
      ? `Deseja ABRIR o período de matrículas (${novoSemestre})? Todas as matérias continuam no banco e ativas, apenas zerando os alunos inscritos para iniciar nova matrícula.`
      : `Deseja ABRIR o período de matrículas (${semestreAnterior})? As matérias continuam ativas e as inscrições serão reiniciadas.`;

    if (!confirm(msgConfirm)) return;

    if (jaEstavaEncerrado) {
      const { error: errDesativar } = await supabaseClient
        .from('periodos_matricula')
        .update({ ativo: false })
        .neq('semestre', novoSemestre);
      if (errDesativar) return showAlert('Erro ao atualizar períodos anteriores no banco: ' + errDesativar.message);

      const { data: periodoExistente, error: errBuscaPer } = await supabaseClient
        .from('periodos_matricula')
        .select('*')
        .eq('semestre', novoSemestre)
        .limit(1);
      if (errBuscaPer) return showAlert('Erro ao consultar período no banco: ' + errBuscaPer.message);

      if (periodoExistente && periodoExistente.length > 0) {
        const { error: errUpdPer } = await supabaseClient
          .from('periodos_matricula')
          .update({ ativo: true })
          .eq('id', periodoExistente[0].id);
        if (errUpdPer) return showAlert('Erro ao abrir período no banco: ' + errUpdPer.message);
      } else {
        const { error: errInsPer } = await supabaseClient
          .from('periodos_matricula')
          .insert({
            semestre: novoSemestre,
            data_inicio: periodoAtualObj?.data_inicio || null,
            data_fim: periodoAtualObj?.data_fim || null,
            ativo: true
          });
        if (errInsPer) return showAlert('Erro ao criar novo período no banco: ' + errInsPer.message);
      }

      SEMESTRE_ATUAL = novoSemestre;
    } else if (periodoAtualObj && periodoAtualObj.id) {
      const { error } = await supabaseClient
        .from('periodos_matricula')
        .update({ ativo: true })
        .eq('id', periodoAtualObj.id);
      if (error) return showAlert('Erro ao abrir período no banco: ' + error.message);
    }

    // Mantém todas as matérias existentes no banco, reativa todas como ATIVA com 60 vagas e zera apenas os alunos inscritos
    const { error: errAtivarDisc } = await supabaseClient
      .from('disciplinas')
      .update({ status: 'ATIVA', max_alunos: 60, min_alunos: 3 })
      .not('id', 'is', null);
    if (errAtivarDisc) return showAlert('Erro ao reativar matérias no banco: ' + errAtivarDisc.message);

    const { error: errLimparMat } = await supabaseClient
      .from('matriculas')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    if (errLimparMat) return showAlert('Erro ao zerar inscrições de alunos no banco: ' + errLimparMat.message);

    const { error: errLimparCob } = await supabaseClient
      .from('notificacoes_cobranca')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    if (errLimparCob) return showAlert('Erro ao limpar cobranças do ciclo anterior no banco: ' + errLimparCob.message);

    showAlert(`Período ${SEMESTRE_ATUAL} ABERTO! Todas as matérias continuam disponíveis e ativas, sem alunos inscritos.`, 'success');
    await carregarDadosSecretaria();
  });

  document.getElementById('btnEncerrarPeriodo').addEventListener('click', async () => {
    if (!confirm(`Deseja ENCERRAR o período ${SEMESTRE_ATUAL} e processar as turmas deste semestre (mínimo 3 alunos)?`)) return;

    if (periodoAtualObj && periodoAtualObj.id) {
      const { error: errPeriodo } = await supabaseClient
        .from('periodos_matricula')
        .update({ ativo: false })
        .eq('id', periodoAtualObj.id);

      if (errPeriodo) return showAlert('Erro ao encerrar período: ' + errPeriodo.message);
    }

    const semestreEncerrado = periodoAtualObj?.semestre || SEMESTRE_ATUAL;
    const { data: disciplinas, error: errDiscFetch } = await supabaseClient
      .from('disciplinas')
      .select('id, codigo, min_alunos, matriculas(id, semestre)');

    if (errDiscFetch) {
      return showAlert('Erro ao buscar turmas para processamento: ' + errDiscFetch.message);
    }

    const falhasAtualizacao = [];
    if (disciplinas) {
      for (const d of disciplinas) {
        const qtd = d.matriculas ? d.matriculas.filter(m => !m.semestre || m.semestre === semestreEncerrado).length : 0;
        const min = Math.max(Number(d.min_alunos || 3), 3);
        const novoStatus = qtd >= min ? 'ATIVA' : 'CANCELADA';
        const { error: errUpdDisc } = await supabaseClient
          .from('disciplinas')
          .update({ status: novoStatus })
          .eq('id', d.id);

        if (errUpdDisc) {
          falhasAtualizacao.push(`${d.codigo || d.id}: ${errUpdDisc.message}`);
        }
      }
    }

    if (falhasAtualizacao.length > 0) {
      return showAlert(
        `Período ${semestreEncerrado} encerrado, mas houve erro ao atualizar algumas turmas: ${falhasAtualizacao.join('; ')}`,
        'warning'
      );
    }

    showAlert(`Período ${semestreEncerrado} encerrado e turmas do semestre processadas com sucesso!`, 'success');
    await carregarDadosSecretaria();
  });
}

function abrirModalDisciplina(disciplinaId = null) {
  const form = document.getElementById('formDisciplina');
  form.reset();
  document.getElementById('discId').value = '';

  if (disciplinaId) {
    const d = disciplinasCacheSec.find(item => item.id === disciplinaId);
    if (d) {
      document.getElementById('modalDisciplinaTitulo').textContent = 'Editar Disciplina';
      document.getElementById('discId').value = d.id;
      document.getElementById('discCodigo').value = d.codigo;
      document.getElementById('discNome').value = d.nome;
      document.getElementById('discCurso').value = d.curso_id;
      document.getElementById('discTipo').value = (d.tipo || 'OBRIGATORIA').toUpperCase();
      document.getElementById('discProfessor').value = d.professor_id || '';
      document.getElementById('discCreditos').value = d.creditos || 4;
      document.getElementById('discMaxAlunos').value = 60;
      document.getElementById('discSemestre').value = d.semestre || SEMESTRE_ATUAL;
    }
  } else {
    document.getElementById('modalDisciplinaTitulo').textContent = 'Ofertar Nova Disciplina';
    document.getElementById('discSemestre').value = SEMESTRE_ATUAL;
  }

  new bootstrap.Modal(document.getElementById('modalDisciplina')).show();
}

function abrirModalUsuario(usuarioId = null) {
  const form = document.getElementById('formUsuario');
  form.reset();
  document.getElementById('usrId').value = '';

  const groupSenha = document.getElementById('groupUsrSenha');
  const inputSenha = document.getElementById('usrSenha');
  const groupCurso = document.getElementById('groupUsrCurso');

  if (usuarioId) {
    const u = usuariosCacheSec.find(item => item.id === usuarioId);
    if (u) {
      document.getElementById('modalUsuarioTitulo').textContent = 'Editar Usuário';
      document.getElementById('usrId').value = u.id;
      document.getElementById('usrTipo').value = u.tipo_usuario;
      document.getElementById('usrTipo').disabled = true;
      document.getElementById('usrNome').value = u.nome;
      document.getElementById('usrEmail').value = u.email;
      document.getElementById('usrRegistro').value = u.registro_academico || '';
      document.getElementById('usrCurso').value = u.curso_id || '';
      groupCurso.classList.toggle('d-none', u.tipo_usuario !== 'aluno');
      groupSenha.classList.add('d-none');
      inputSenha.required = false;
    }
  } else {
    document.getElementById('modalUsuarioTitulo').textContent = 'Cadastrar Professor ou Aluno';
    document.getElementById('usrTipo').disabled = false;
    document.getElementById('usrTipo').value = 'professor';
    groupCurso.classList.add('d-none');
    groupSenha.classList.remove('d-none');
    inputSenha.required = true;
  }

  new bootstrap.Modal(document.getElementById('modalUsuario')).show();
}

function abrirModalCobranca(id, nomeAluno, totalDisc, totalCred, valorAtual) {
  if (periodoAtualObj && periodoAtualObj.ativo === true) {
    return showAlert('Você só pode mandar boleto depois de encerrar o período de matrículas!', 'warning');
  }
  document.getElementById('cobId').value = id;
  document.getElementById('cobNomeAluno').textContent = nomeAluno;
  document.getElementById('cobResumoGrade').textContent = `${totalDisc} disciplinas matriculadas • ${totalCred} créditos`;
  document.getElementById('cobValor').value = Number(valorAtual || (totalCred * VALOR_CREDITO_SEC)).toFixed(2);
  const venc = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
  document.getElementById('cobVencimento').value = `${venc.getFullYear()}-${String(venc.getMonth() + 1).padStart(2, '0')}-${String(venc.getDate()).padStart(2, '0')}`;
  document.getElementById('cobObservacao').value = `Mensalidade Semestral ${SEMESTRE_ATUAL} (${totalCred} créditos)`;

  new bootstrap.Modal(document.getElementById('modalEnviarCobranca')).show();
}

async function excluirCurso(id) {
  if (!confirm('Deseja excluir este curso?')) return;

  const { count: qtdDisc, error: errCheckDisc } = await supabaseClient
    .from('disciplinas')
    .select('id', { count: 'exact', head: true })
    .eq('curso_id', id);

  if (errCheckDisc) {
    return showAlert('Erro ao verificar disciplinas vinculadas ao curso: ' + errCheckDisc.message);
  }
  if ((qtdDisc || 0) > 0) {
    return showAlert('Não é possível excluir este curso pois existem disciplinas vinculadas a ele.');
  }

  const { count: qtdAlunos, error: errCheckAluno } = await supabaseClient
    .from('perfis')
    .select('id', { count: 'exact', head: true })
    .eq('curso_id', id);

  if (errCheckAluno) {
    return showAlert('Erro ao verificar alunos vinculados ao curso: ' + errCheckAluno.message);
  }
  if ((qtdAlunos || 0) > 0) {
    return showAlert('Não é possível excluir este curso pois existem alunos vinculados a ele.');
  }

  const { error } = await supabaseClient.from('cursos').delete().eq('id', id);
  if (error) return showAlert('Erro ao excluir curso: ' + error.message);
  showAlert('Curso removido!', 'warning');
  await carregarDadosSecretaria();
}

async function excluirDisciplina(id) {
  if (!confirm('Deseja excluir esta disciplina?')) return;

  const { count: qtdMat, error: errCheckMat } = await supabaseClient
    .from('matriculas')
    .select('id', { count: 'exact', head: true })
    .eq('disciplina_id', id);

  if (errCheckMat) {
    return showAlert('Erro ao verificar matrículas da disciplina: ' + errCheckMat.message);
  }
  if ((qtdMat || 0) > 0) {
    return showAlert('Não é possível excluir esta disciplina pois há alunos matriculados nela.');
  }

  const { error } = await supabaseClient.from('disciplinas').delete().eq('id', id);
  if (error) return showAlert('Erro ao excluir disciplina: ' + error.message);
  showAlert('Disciplina removida!', 'warning');
  await carregarDadosSecretaria();
}

async function excluirPerfilUsuario(id, nome) {
  if (!confirm(`Deseja remover o perfil de "${nome}"?`)) return;
  const { error } = await supabaseClient.from('perfis').delete().eq('id', id);
  if (error) return showAlert('Erro ao remover perfil: ' + error.message);
  showAlert('Perfil removido com sucesso!', 'warning');
  await carregarDadosSecretaria();
}

async function carregarDadosSecretaria() {
  periodoAtualObj = await obterPeriodoVigente();
  const semestreVigente = periodoAtualObj.semestre || SEMESTRE_ATUAL;

  document.getElementById('secSemestreAtual').textContent = semestreVigente;
  document.getElementById('secSemestreDiscLabel').textContent = semestreVigente;
  const matSemEl = document.getElementById('secSemestreMatLabel');
  if (matSemEl) matSemEl.textContent = semestreVigente;

  document.getElementById('perSemestre').value = semestreVigente;
  document.getElementById('perInicio').value = periodoAtualObj.data_inicio || '';
  document.getElementById('perFim').value = periodoAtualObj.data_fim || '';
  document.getElementById('perAtivo').checked = periodoAtualObj.ativo === true;

  document.getElementById('secDatasPeriodo').textContent = '';

  const abertoAgora = isPeriodoDentroDasDatas(periodoAtualObj);
  const badge = document.getElementById('secStatusPeriodo');
  if (abertoAgora) {
    badge.textContent = 'ABERTO';
    badge.className = 'badge fs-6 px-3 py-2 bg-success';
  } else {
    badge.textContent = 'ENCERRADO';
    badge.className = 'badge fs-6 px-3 py-2 bg-danger';
  }

  const { data: cursos } = await supabaseClient.from('cursos').select('*').order('nome');
  cursosCacheSec = cursos || [];
  const optionsCursos = cursosCacheSec.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.nome)}</option>`).join('');
  document.getElementById('discCurso').innerHTML = optionsCursos;
  document.getElementById('usrCurso').innerHTML = optionsCursos;

  document.getElementById('tabelaSecCursos').innerHTML = cursosCacheSec.length > 0
    ? cursosCacheSec.map(c => `
        <tr>
          <td><strong>${escapeHtml(c.nome)}</strong></td>
          <td>${Number(c.total_creditos ?? 0)} créditos</td>
          <td class="text-end">
            <button class="btn btn-outline-danger btn-sm btn-del-curso" data-id="${escapeHtml(c.id)}">Excluir</button>
          </td>
        </tr>
      `).join('')
    : `<tr><td colspan="3" class="text-muted text-center">Nenhum curso cadastrado.</td></tr>`;

  document.querySelectorAll('.btn-del-curso').forEach(btn => {
    btn.addEventListener('click', () => excluirCurso(btn.dataset.id));
  });

  const { data: perfis } = await supabaseClient
    .from('perfis')
    .select('*, cursos(nome)')
    .order('nome');

  usuariosCacheSec = perfis || [];
  const profs = usuariosCacheSec.filter(p => p.tipo_usuario === 'professor');
  const alunos = usuariosCacheSec.filter(p => p.tipo_usuario === 'aluno');

  document.getElementById('discProfessor').innerHTML = profs
    .map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.nome)}</option>`)
    .join('');

  document.getElementById('countSecProfs').textContent = profs.length;
  document.getElementById('tabelaSecProfessores').innerHTML = profs.length > 0
    ? profs.map(p => `
        <tr>
          <td><span class="badge bg-light text-dark border">${escapeHtml(p.registro_academico || '-')}</span></td>
          <td><strong>${escapeHtml(p.nome)}</strong></td>
          <td>${escapeHtml(p.email)}</td>
          <td class="text-end">
            <button class="btn btn-outline-secondary btn-sm me-1 btn-edit-usr" data-id="${escapeHtml(p.id)}">Editar</button>
            <button class="btn btn-outline-danger btn-sm btn-del-usr" data-id="${escapeHtml(p.id)}" data-nome="${escapeHtml(p.nome)}">Excluir</button>
          </td>
        </tr>
      `).join('')
    : `<tr><td colspan="4" class="text-muted text-center">Nenhum professor cadastrado.</td></tr>`;

  document.getElementById('countSecAlunos').textContent = alunos.length;
  document.getElementById('tabelaSecAlunos').innerHTML = alunos.length > 0
    ? alunos.map(a => `
        <tr>
          <td><span class="badge bg-light text-dark border">${escapeHtml(a.registro_academico || '-')}</span></td>
          <td><strong>${escapeHtml(a.nome)}</strong></td>
          <td>${escapeHtml(a.email)}</td>
          <td>${escapeHtml(a.cursos?.nome || 'Não vinculado')}</td>
          <td class="text-end">
            <button class="btn btn-outline-secondary btn-sm me-1 btn-edit-usr" data-id="${escapeHtml(a.id)}">Editar</button>
            <button class="btn btn-outline-danger btn-sm btn-del-usr" data-id="${escapeHtml(a.id)}" data-nome="${escapeHtml(a.nome)}">Excluir</button>
          </td>
        </tr>
      `).join('')
    : `<tr><td colspan="5" class="text-muted text-center">Nenhum aluno cadastrado.</td></tr>`;

  document.querySelectorAll('.btn-edit-usr').forEach(btn => {
    btn.addEventListener('click', () => abrirModalUsuario(btn.dataset.id));
  });
  document.querySelectorAll('.btn-del-usr').forEach(btn => {
    btn.addEventListener('click', () => excluirPerfilUsuario(btn.dataset.id, btn.dataset.nome));
  });

  const { data: disciplinas, error: errDiscSec } = await supabaseClient
    .from('disciplinas')
    .select('*, cursos(nome), perfis(nome), matriculas(id, semestre)')
    .order('codigo');

  if (errDiscSec) {
    showAlert('Erro ao carregar disciplinas do banco: ' + errDiscSec.message);
  }

  disciplinasCacheSec = disciplinas || [];
  document.getElementById('tabelaSecDisciplinas').innerHTML = disciplinasCacheSec.length > 0
    ? disciplinasCacheSec.map(d => {
        const totalInscritos = d.matriculas
          ? d.matriculas.filter(m => !m.semestre || m.semestre === semestreVigente).length
          : 0;
        const maxAlunos = 60;
        const status = (d.status || 'ABERTA').toUpperCase();
        const modalidade = (d.tipo || 'OBRIGATORIA').toUpperCase();
        const corStatus = status === 'ATIVA' ? 'success' : status === 'CANCELADA' ? 'danger' : 'warning text-dark';

        return `
          <tr>
            <td><strong>${escapeHtml(d.codigo)}</strong></td>
            <td>${escapeHtml(d.nome)}</td>
            <td>${escapeHtml(d.cursos?.nome || '-')}</td>
            <td>
              <span class="badge ${modalidade === 'OBRIGATORIA' ? 'bg-primary' : 'bg-secondary'}">
                ${modalidade === 'OBRIGATORIA' ? 'Obrigatória' : 'Optativa'}
              </span>
            </td>
            <td>${escapeHtml(d.perfis?.nome || 'Não atribuído')}</td>
            <td>${totalInscritos} / ${maxAlunos}</td>
            <td><span class="badge bg-${corStatus}">${escapeHtml(status)}</span></td>
            <td class="text-end text-nowrap">
              <button class="btn btn-outline-secondary btn-sm me-1 btn-edit-disc" data-id="${escapeHtml(d.id)}">Editar</button>
              <button class="btn btn-outline-danger btn-sm btn-del-disc" data-id="${escapeHtml(d.id)}">Excluir</button>
            </td>
          </tr>
        `;
      }).join('')
    : `<tr><td colspan="8" class="text-muted text-center">Nenhuma disciplina cadastrada para ${escapeHtml(semestreVigente)}.</td></tr>`;

  document.querySelectorAll('.btn-edit-disc').forEach(btn => {
    btn.addEventListener('click', () => abrirModalDisciplina(btn.dataset.id));
  });
  document.querySelectorAll('.btn-del-disc').forEach(btn => {
    btn.addEventListener('click', () => excluirDisciplina(btn.dataset.id));
  });

  const { data: matriculasRecebidas } = await supabaseClient
    .from('matriculas')
    .select('*, perfis(nome, registro_academico, cursos(nome)), disciplinas(codigo, nome, creditos, tipo, status)')
    .eq('semestre', semestreVigente);

  const listaMatriculasSec = matriculasRecebidas || [];
  const countMatEl = document.getElementById('countSecMatriculas');
  if (countMatEl) countMatEl.textContent = listaMatriculasSec.length;

  const tbodyMatSec = document.getElementById('tabelaSecMatriculas');
  if (tbodyMatSec) {
    tbodyMatSec.innerHTML = listaMatriculasSec.length > 0
      ? listaMatriculasSec.map(m => {
          const nomeAluno = m.perfis?.nome || 'Aluno';
          const raAluno = m.perfis?.registro_academico || '-';
          const cursoAluno = m.perfis?.cursos?.nome || '-';
          const codDisc = m.disciplinas?.codigo || '-';
          const nomeDisc = m.disciplinas?.nome || '-';
          const credDisc = Number(m.disciplinas?.creditos || 0);
          const modalidade = (m.tipo || m.disciplinas?.tipo || 'OBRIGATORIA').toUpperCase();
          const ehObrig = modalidade === 'OBRIGATORIA';
          const statusTurma = (m.disciplinas?.status || 'ABERTA').toUpperCase();
          const corTurma = statusTurma === 'ATIVA' ? 'bg-success' : statusTurma === 'CANCELADA' ? 'bg-danger' : 'bg-warning text-dark';

          return `
            <tr>
              <td><strong>${escapeHtml(nomeAluno)}</strong></td>
              <td><span class="badge bg-light text-dark border">${escapeHtml(raAluno)}</span></td>
              <td>${escapeHtml(cursoAluno)}</td>
              <td><strong>${escapeHtml(codDisc)}</strong> — ${escapeHtml(nomeDisc)}</td>
              <td>
                <span class="badge ${ehObrig ? 'bg-primary' : 'bg-secondary'}">
                  ${ehObrig ? 'Obrigatória' : 'Optativa'}
                </span>
              </td>
              <td>${credDisc} créd.</td>
              <td><span class="badge ${corTurma}">${escapeHtml(statusTurma)}</span></td>
            </tr>
          `;
        }).join('')
      : `<tr><td colspan="7" class="text-muted text-center py-3">Nenhuma matrícula recebida neste semestre ainda.</td></tr>`;
  }

  const { data: cobrancas } = await supabaseClient
    .from('notificacoes_cobranca')
    .select('*, perfis(nome, registro_academico)')
    .order('enviado_em', { ascending: false });

  const listaCobrancas = cobrancas || [];
  document.getElementById('tabelaSecCobrancas').innerHTML = listaCobrancas.length > 0
    ? listaCobrancas.map(c => {
        const nomeAluno = c.perfis?.nome || c.aluno_id;
        const ra = c.perfis?.registro_academico ? ` (${c.perfis.registro_academico})` : '';
        const itens = Array.isArray(c.payload) ? c.payload : [];
        const resumoFormatado = itens.length > 0
          ? itens.map(i => `<span class="badge bg-light text-dark border me-1 mb-1">${escapeHtml(i.codigo)}</span>`).join('')
          : `${Number(c.total_disciplinas)} disc.`;

        const valor = Number(c.valor_total || (c.total_creditos * VALOR_CREDITO_SEC));
        const valorFmt = valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        const status = (c.status || 'AGUARDANDO_SECRETARIA').toUpperCase();

        let statusBadge = '<span class="badge bg-warning text-dark">Pendente (Aguardando Emissão)</span>';
        let acaoLabel = 'Emitir & Enviar Boleto';
        let acaoClass = 'btn-primary';

        if (status === 'GRADE_ALTERADA') {
          statusBadge = '<span class="badge bg-info text-dark">Pendente • Grade Alterada</span>';
          acaoLabel = 'Atualizar & Reenviar';
          acaoClass = 'btn-warning text-dark';
        } else if (status === 'ENVIADA_ALUNO') {
          statusBadge = '<span class="badge bg-warning text-dark border border-warning">Pendente • Enviada ao Aluno</span>';
          acaoLabel = 'Editar / Reenviar';
          acaoClass = 'btn-outline-secondary';
        } else if (status === 'PAGA') {
          statusBadge = '<span class="badge bg-success">Pago</span>';
        }

        const btnMarcarPago = status !== 'PAGA'
          ? `<button type="button" class="btn btn-success btn-sm ms-1 btn-marcar-pago" data-id="${escapeHtml(c.id)}" data-nome="${escapeHtml(nomeAluno)}">Marcar como Pago</button>`
          : '';

        const periodoAindaAberto = periodoAtualObj && periodoAtualObj.ativo === true;
        const btnEmitirHtml = periodoAindaAberto
          ? `<button type="button" class="btn btn-secondary btn-sm" disabled title="Encerre o período de matrículas antes de enviar boleto">Aguarda Encerrar Período</button>`
          : `<button type="button" class="btn ${acaoClass} btn-sm btn-emitir-cob" data-id="${escapeHtml(c.id)}" data-nome="${escapeHtml(nomeAluno)}" data-disc="${Number(c.total_disciplinas)}" data-cred="${Number(c.total_creditos)}" data-valor="${valor}">${acaoLabel}</button>`;

        const acaoHtml = status === 'PAGA'
          ? '<span class="text-success small fw-semibold">✓ Pago</span>'
          : `<div class="d-inline-flex flex-wrap justify-content-end gap-1">
               ${btnEmitirHtml}
               ${btnMarcarPago}
             </div>`;

        return `
          <tr>
            <td>${c.enviado_em ? escapeHtml(new Date(c.enviado_em).toLocaleString('pt-BR')) : '-'}</td>
            <td><strong>${escapeHtml(nomeAluno)}</strong><small class="text-muted">${escapeHtml(ra)}</small></td>
            <td>${escapeHtml(c.semestre)}</td>
            <td>${resumoFormatado}<div class="small text-muted">${Number(c.total_disciplinas)} disc. • ${Number(c.total_creditos)} créd.</div></td>
            <td><strong>${escapeHtml(valorFmt)}</strong></td>
            <td>${statusBadge}</td>
            <td class="text-end">${acaoHtml}</td>
          </tr>
        `;
      }).join('')
    : `<tr><td colspan="7" class="text-muted text-center py-3">Nenhuma notificação de cobrança recebida ainda.</td></tr>`;

  document.querySelectorAll('.btn-emitir-cob').forEach(btn => {
    btn.addEventListener('click', () => {
      abrirModalCobranca(
        btn.dataset.id,
        btn.dataset.nome,
        parseInt(btn.dataset.disc, 10),
        parseInt(btn.dataset.cred, 10),
        parseFloat(btn.dataset.valor)
      );
    });
  });

  document.querySelectorAll('.btn-marcar-pago').forEach(btn => {
    btn.addEventListener('click', async () => {
      const cobId = btn.dataset.id;
      const nomeAluno = btn.dataset.nome;
      if (!confirm(`Confirmar o recebimento do pagamento (PIX/boleto) de "${nomeAluno}" e marcar como PAGO?`)) return;

      const { error } = await supabaseClient
        .from('notificacoes_cobranca')
        .update({ status: 'PAGA' })
        .eq('id', cobId);

      if (error) return showAlert('Erro ao marcar cobrança como paga: ' + error.message);
      showAlert(`Cobrança de "${nomeAluno}" marcada como PAGA!`, 'success');
      await carregarDadosSecretaria();
    });
  });
}
