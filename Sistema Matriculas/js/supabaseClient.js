const SUPABASE_URL = 'https://prtzcapqsmadbnypckbb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBydHpjYXBxc21hZGJueXBja2JiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ0Nzc3NzQsImV4cCI6MjExMDA1Mzc3NH0.SN0hjkO8xeqd2CrFv8PrsZKf5Nx5DmtmusaGDz2YdkU';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Utilitario global de sanitizacao contra XSS
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const parts = String(dateStr).split('-').map(Number);
  if (parts.length === 3 && parts.every(n => !Number.isNaN(n))) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDateBr(dateStr) {
  const dt = parseLocalDate(dateStr);
  return dt ? dt.toLocaleDateString('pt-BR') : 'A definir';
}

// Consulta contagem real no banco para evitar corrida na regra de 60 vagas
async function obterContagemAtualMatriculas(disciplinaId, semestre) {
  const { count, error } = await supabaseClient
    .from('matriculas')
    .select('id', { count: 'exact', head: true })
    .eq('disciplina_id', disciplinaId)
    .eq('semestre', semestre);

  if (error) {
    throw new Error('Erro ao verificar vagas atuais da disciplina: ' + error.message);
  }
  return Number(count || 0);
}
