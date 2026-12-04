async function initProfessor(perfil) {
  const container = document.getElementById('listaTurmasProfessor');
  const periodo = await obterPeriodoVigente();
  const semestreVig = periodo?.semestre || SEMESTRE_ATUAL;

  const { data: disciplinas, error } = await supabaseClient
    .from('disciplinas')
    .select(`
      *,
      cursos(nome),
      matriculas(
        tipo,
        perfis(nome, registro_academico, email)
      )
    `)
    .eq('professor_id', perfil.id)
    .order('codigo');

  if (error) return showAlert('Erro ao carregar turmas: ' + error.message);

  if (!disciplinas || disciplinas.length === 0) {
    container.innerHTML = `<div class="col-12"><div class="alert alert-info">Você não possui disciplinas alocadas no semestre ${escapeHtml(semestreVig)}.</div></div>`;
    return;
  }

  container.innerHTML = disciplinas.map(d => {
    const alunos = d.matriculas || [];
    const maxAlunos = Math.min(d.max_alunos || 60, 60);
    const modalidade = (d.tipo || 'OBRIGATORIA').toUpperCase();
    const statusDisc = (d.status || 'ABERTA').toUpperCase();
    const corStatus = statusDisc === 'ATIVA' ? 'bg-success' : statusDisc === 'CANCELADA' ? 'bg-danger' : 'bg-warning text-dark';

    const listaAlunosHtml = alunos.length > 0
      ? `<ul class="list-group list-group-flush">
          ${alunos.map(m => `
            <li class="list-group-item d-flex justify-content-between align-items-center">
              <div>
                <strong>${escapeHtml(m.perfis?.nome || 'Aluno')}</strong> <small class="text-muted">(${escapeHtml(m.perfis?.registro_academico || 'S/R')})</small><br>
                <small class="text-muted">${escapeHtml(m.perfis?.email || '')}</small>
              </div>
              <span class="badge ${(m.tipo || '').toUpperCase() === 'OBRIGATORIA' ? 'bg-primary' : 'bg-secondary'}">
                ${(m.tipo || '').toUpperCase() === 'OBRIGATORIA' ? 'Obrigatória' : 'Optativa'}
              </span>
            </li>
          `).join('')}
         </ul>`
      : `<p class="text-muted small mb-0">Nenhum aluno matriculado até o momento.</p>`;

    return `
      <div class="col-md-6">
        <div class="card h-100">
          <div class="card-header d-flex justify-content-between align-items-center gap-2">
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <strong>${escapeHtml(d.codigo)} - ${escapeHtml(d.nome)}</strong>
                <span class="badge ${modalidade === 'OBRIGATORIA' ? 'bg-primary-subtle text-primary' : 'bg-secondary-subtle text-secondary-emphasis'}">
                  ${modalidade === 'OBRIGATORIA' ? 'Obrigatória' : 'Optativa'}
                </span>
                <span class="badge ${corStatus}">${escapeHtml(statusDisc)}</span>
              </div>
              <small class="text-muted">${escapeHtml(d.cursos?.nome || '')}</small>
            </div>
            <span class="badge bg-dark text-nowrap">${alunos.length} / ${maxAlunos} alunos</span>
          </div>
          <div class="card-body">
            <h6 class="small text-uppercase text-muted mb-2">Alunos Matriculados</h6>
            ${listaAlunosHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');
}
