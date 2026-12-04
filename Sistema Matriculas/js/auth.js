const alertBox = document.getElementById('alertBox');

const NOMES_PERFIS = {
  aluno: 'Aluno',
  professor: 'Professor',
  secretaria: 'Secretária'
};

function exibirMensagem(msg, tipo = 'danger') {
  alertBox.className = `alert alert-${tipo}`;
  alertBox.textContent = msg;
  alertBox.classList.remove('d-none');
}

async function carregarCursosCadastro() {
  const selectCurso = document.getElementById('regCurso');
  if (!selectCurso) return;

  const { data: cursos, error } = await supabaseClient
    .from('cursos')
    .select('id, nome')
    .order('nome');

  if (error || !cursos || cursos.length === 0) {
    selectCurso.innerHTML = '<option value="">Nenhum curso disponível</option>';
    return;
  }

  selectCurso.innerHTML =
    '<option value="" selected disabled>Selecione um curso...</option>' +
    cursos.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.nome)}</option>`).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  carregarCursosCadastro();
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  alertBox.classList.add('d-none');

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const perfilSelecionado = document.querySelector('input[name="loginRole"]:checked')?.value;
  const btnSubmit = document.getElementById('btnLoginSubmit');

  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Verificando acesso...';

  try {
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

    if (error) {
      exibirMensagem('Erro ao entrar: ' + error.message);
      return;
    }

    const { data: perfil, error: perfilError } = await supabaseClient
      .from('perfis')
      .select('tipo_usuario')
      .eq('id', data.user.id)
      .single();

    if (perfilError || !perfil) {
      await supabaseClient.auth.signOut();
      exibirMensagem('Perfil não encontrado no sistema.');
      return;
    }

    if (perfilSelecionado && perfil.tipo_usuario !== perfilSelecionado) {
      const nomeCadastrado = NOMES_PERFIS[perfil.tipo_usuario] || perfil.tipo_usuario;
      const nomeEscolhido = NOMES_PERFIS[perfilSelecionado] || perfilSelecionado;
      sessionStorage.setItem(
        'unisysLoginNotice',
        `A conta acessada pertence ao perfil "${nomeCadastrado}" (não "${nomeEscolhido}"). Você foi direcionado para o painel correspondente ao seu perfil cadastrado.`
      );
    }

    window.location.href = 'dashboard.html';
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Acessar Sistema';
  }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  alertBox.classList.add('d-none');

  const nome = document.getElementById('regNome').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const registro_academico = document.getElementById('regMatricula').value.trim();
  const curso_id = document.getElementById('regCurso').value;
  const password = document.getElementById('regPassword').value;
  const btnSubmit = document.getElementById('btnRegSubmit');

  if (!curso_id) {
    exibirMensagem('Selecione um curso de graduação.');
    return;
  }

  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Cadastrando...';

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          nome,
          tipo_usuario: 'aluno',
          registro_academico,
          curso_id
        }
      }
    });

    if (error) {
      exibirMensagem('Erro no cadastro: ' + error.message);
      return;
    }

    if (data.user) {
      const { error: profileError } = await supabaseClient
        .from('perfis')
        .upsert(
          {
            id: data.user.id,
            nome,
            email,
            tipo_usuario: 'aluno',
            registro_academico,
            curso_id
          },
          { onConflict: 'id' }
        );

      if (profileError) {
        exibirMensagem('Conta criada no Auth; se o e-mail exigir confirmação, o perfil será concluído no primeiro acesso (' + profileError.message + ').', 'warning');
      } else {
        const msgSucesso = data.session
          ? 'Cadastro de aluno realizado com sucesso! Você já pode fazer login.'
          : 'Cadastro realizado! Confirme seu e-mail (se solicitado) e faça login para acessar.';
        exibirMensagem(msgSucesso, 'success');
        document.getElementById('registerForm').reset();
      }
    }
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Cadastrar Aluno';
  }
});
