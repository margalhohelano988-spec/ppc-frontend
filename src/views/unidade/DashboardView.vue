<template>
  <div class="dashboard">
    <header>
      <h1>Sistema PPC</h1>
      <div>
        <span>{{ auth.user?.name }}</span>
        <button @click="handleLogout">Sair</button>
      </div>
    </header>

    <main>
      <div class="actions">
        <h2>Minhas Propostas</h2>
        <button @click="showForm = !showForm">
          {{ showForm ? 'Cancelar' : '+ Nova Proposta' }}
        </button>
      </div>

      <div v-if="showForm" class="form-box">
        <h3>Nova Proposta de Curso</h3>
        <input v-model="form.nome_curso" placeholder="Nome do curso" />
        <input v-model="form.carga_horaria_total" type="number" placeholder="Carga horária total (horas)" />
        <input v-model="form.quantidade_semestres" type="number" placeholder="Quantidade de semestres" />
        <textarea v-model="form.justificativa" placeholder="Justificativa da criação do curso"></textarea>
        <textarea v-model="form.impacto_social" placeholder="Impacto social"></textarea>

        <div class="disciplines-section">
          <h4>Disciplinas por Semestre</h4>
          <div v-for="(disc, index) in form.disciplines" :key="index" class="discipline-row">
            <input v-model="disc.nome" placeholder="Nome da disciplina" />
            <input v-model="disc.carga_horaria" type="number" placeholder="Carga horária" />
            <input v-model="disc.semestre" type="number" placeholder="Semestre" />
            <button class="btn-remove" @click="removeDisc(index)">✕</button>
          </div>
          <button class="btn-add" @click="addDisc">+ Adicionar Disciplina</button>
        </div>

        <div v-if="formError" class="error">{{ formError }}</div>
        <button class="btn-submit" @click="submitProposal" :disabled="submitting">
          {{ submitting ? 'Enviando...' : 'Enviar Proposta' }}
        </button>
      </div>

      <div v-if="loading" class="loading">Carregando...</div>
      <div v-else-if="proposals.length === 0" class="empty">Nenhuma proposta encontrada.</div>
      <div v-else class="proposals-list">
        <div v-for="p in proposals" :key="p.id" class="proposal-card">
          <div class="proposal-header">
            <h3>{{ p.nome_curso }}</h3>
            <span :class="'badge badge-' + p.status">{{ p.status }}</span>
          </div>
          <p>{{ p.quantidade_semestres }} semestres · {{ p.carga_horaria_total }}h</p>
          <p class="justificativa">{{ p.justificativa }}</p>
          <div v-if="p.reviews?.length" class="reviews">
            <h4>Avaliações:</h4>
            <div v-for="r in p.reviews" :key="r.id" class="review">
              <strong>{{ r.user?.name }}:</strong> {{ r.comentario }}
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import api from '../../axios'

const router = useRouter()
const auth = useAuthStore()

const proposals = ref([])
const loading = ref(true)
const showForm = ref(false)
const submitting = ref(false)
const formError = ref('')

const form = ref({
  nome_curso: '',
  carga_horaria_total: '',
  quantidade_semestres: '',
  justificativa: '',
  impacto_social: '',
  disciplines: [{ nome: '', carga_horaria: '', semestre: '' }],
})

function addDisc() {
  form.value.disciplines.push({ nome: '', carga_horaria: '', semestre: '' })
}

function removeDisc(index) {
  form.value.disciplines.splice(index, 1)
}

async function loadProposals() {
  loading.value = true
  try {
    const res = await api.get('/proposals')
    proposals.value = res.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function submitProposal() {
  submitting.value = true
  formError.value = ''
  try {
    await api.post('/proposals', form.value)
    showForm.value = false
    form.value = {
      nome_curso: '',
      carga_horaria_total: '',
      quantidade_semestres: '',
      justificativa: '',
      impacto_social: '',
      disciplines: [{ nome: '', carga_horaria: '', semestre: '' }],
    }
    await loadProposals()
  } catch (e) {
    formError.value = 'Erro ao enviar proposta. Verifique os campos.'
  } finally {
    submitting.value = false
  }
}

function handleLogout() {
  auth.logout()
  router.push('/login')
}

onMounted(loadProposals)
</script>

<style scoped>
* { box-sizing: border-box; }
.dashboard { min-height: 100vh; background: #f0f2f5; }
header {
  background: #1a1a2e;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
header h1 { margin: 0; font-size: 1.2rem; }
header button {
  background: #e67e22;
  color: white;
  border: none;
  padding: 0.4rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  margin-left: 1rem;
}
main { padding: 2rem; max-width: 900px; margin: 0 auto; }
.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}
.actions button {
  background: #e67e22;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
}
.form-box {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
input, textarea {
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 0.95rem;
  width: 100%;
}
textarea { min-height: 80px; resize: vertical; }
.discipline-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
.discipline-row input { flex: 1; }
.btn-remove {
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.4rem 0.6rem;
  cursor: pointer;
}
.btn-add {
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  margin-top: 0.5rem;
}
.btn-submit {
  background: #1a1a2e;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.75rem;
  cursor: pointer;
  font-size: 1rem;
}
.proposal-card {
  background: white;
  padding: 1.2rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
.proposal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.proposal-header h3 { margin: 0; }
.badge {
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
  text-transform: uppercase;
}
.badge-pendente { background: #ffeaa7; color: #856404; }
.badge-em_avaliacao { background: #cce5ff; color: #004085; }
.badge-devolvida { background: #f8d7da; color: #721c24; }
.badge-encaminhada { background: #d4edda; color: #155724; }
.badge-aprovada { background: #d4edda; color: #155724; }
.badge-reprovada { background: #f8d7da; color: #721c24; }
.justificativa { color: #666; font-size: 0.9rem; }
.reviews { margin-top: 1rem; border-top: 1px solid #eee; padding-top: 0.8rem; }
.review { background: #f8f9fa; padding: 0.5rem; border-radius: 4px; margin-top: 0.4rem; }
.loading, .empty { text-align: center; color: #666; padding: 2rem; }
.error { background: #fee; color: #c00; padding: 0.5rem; border-radius: 4px; }
</style>