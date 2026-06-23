<template>
  <div class="dashboard">
    <header>
      <h1>Sistema PPC — Avaliador</h1>
      <div>
        <span>{{ auth.user?.name }}</span>
        <button @click="handleLogout">Sair</button>
      </div>
    </header>

    <main>
      <h2>Propostas para Avaliação</h2>

      <div v-if="loading" class="loading">Carregando...</div>
      <div v-else-if="proposals.length === 0" class="empty">Nenhuma proposta encontrada.</div>

      <div v-else class="proposals-list">
        <div v-for="p in proposals" :key="p.id" class="proposal-card">
          <div class="proposal-header">
            <h3>{{ p.nome_curso }}</h3>
            <span :class="'badge badge-' + p.status">{{ p.status }}</span>
          </div>
          <p><strong>Unidade:</strong> {{ p.user?.name }}</p>
          <p><strong>Semestres:</strong> {{ p.quantidade_semestres }} · <strong>Carga:</strong> {{ p.carga_horaria_total }}h</p>
          <p><strong>Justificativa:</strong> {{ p.justificativa }}</p>
          <p><strong>Impacto Social:</strong> {{ p.impacto_social }}</p>

          <div class="disciplines" v-if="p.disciplines?.length">
            <h4>Grade Curricular</h4>
            <table>
              <thead>
                <tr>
                  <th>Semestre</th>
                  <th>Disciplina</th>
                  <th>Carga Horária</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="d in p.disciplines" :key="d.id">
                  <td>{{ d.semestre }}º</td>
                  <td>{{ d.nome }}</td>
                  <td>{{ d.carga_horaria }}h</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="p.reviews?.length" class="reviews">
            <h4>Histórico de Avaliações</h4>
            <div v-for="r in p.reviews" :key="r.id" class="review">
              <strong>{{ r.user?.name }}:</strong> {{ r.comentario }}
              <span :class="'badge badge-' + r.acao">{{ r.acao }}</span>
            </div>
          </div>

          <div class="review-form" v-if="!['aprovada','reprovada'].includes(p.status)">
            <h4>Avaliar Proposta</h4>
            <textarea
              v-model="reviews[p.id].comentario"
              placeholder="Comentários e recomendações..."
            ></textarea>
            <div class="review-actions">
              <button class="btn-devolver" @click="submitReview(p.id, 'devolvida')">
                ↩ Devolver à Unidade
              </button>
              <button class="btn-encaminhar" @click="submitReview(p.id, 'encaminhada')">
                ✓ Encaminhar à Câmara
              </button>
            </div>
            <div v-if="reviews[p.id].error" class="error">{{ reviews[p.id].error }}</div>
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
const reviews = ref({})

async function loadProposals() {
  loading.value = true
  try {
    const res = await api.get('/proposals')
    proposals.value = res.data
    res.data.forEach(p => {
      reviews.value[p.id] = { comentario: '', error: '' }
    })
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function submitReview(proposalId, acao) {
  const review = reviews.value[proposalId]
  review.error = ''
  if (!review.comentario.trim()) {
    review.error = 'Insira um comentário antes de avaliar.'
    return
  }
  try {
    await api.post(`/proposals/${proposalId}/reviews`, {
      comentario: review.comentario,
      acao,
    })
    await loadProposals()
  } catch (e) {
    review.error = 'Erro ao enviar avaliação.'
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
.proposal-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
.proposal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.8rem;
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
.badge-devolvida { background: #f8d7da; color: #721c24; }
.badge-encaminhada { background: #cce5ff; color: #004085; }
.badge-aprovada { background: #d4edda; color: #155724; }
.badge-reprovada { background: #f8d7da; color: #721c24; }
table { width: 100%; border-collapse: collapse; margin-top: 0.5rem; }
th, td { padding: 0.5rem; border: 1px solid #eee; text-align: left; }
th { background: #f8f9fa; }
.reviews { margin-top: 1rem; border-top: 1px solid #eee; padding-top: 0.8rem; }
.review {
  background: #f8f9fa;
  padding: 0.5rem;
  border-radius: 4px;
  margin-top: 0.4rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.review-form { margin-top: 1rem; border-top: 1px solid #eee; padding-top: 1rem; }
textarea {
  width: 100%;
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  min-height: 80px;
  resize: vertical;
  margin-bottom: 0.8rem;
}
.review-actions { display: flex; gap: 1rem; }
.btn-devolver {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
}
.btn-encaminhar {
  background: #27ae60;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  cursor: pointer;
}
.loading, .empty { text-align: center; color: #666; padding: 2rem; }
.error { background: #fee; color: #c00; padding: 0.5rem; border-radius: 4px; margin-top: 0.5rem; }
</style>