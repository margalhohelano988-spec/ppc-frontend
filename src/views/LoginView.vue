<template>
  <div class="login-container">
    <div class="login-box">
      <h1>Sistema PPC</h1>
      <p>ASTTIC/PROEG</p>

      <div v-if="error" class="error">{{ error }}</div>

      <input v-model="email" type="email" placeholder="E-mail" />
      <input v-model="password" type="password" placeholder="Senha" />
      <button @click="handleLogin" :disabled="loading">
        {{ loading ? 'Entrando...' : 'Entrar' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function handleLogin() {
  loading.value = true
  error.value = ''
  try {
    await auth.login(email.value, password.value)
    router.push('/' + auth.userRole)
  } catch (e) {
    error.value = 'E-mail ou senha incorretos.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f0f2f5;
}
.login-box {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
h1 { margin: 0; color: #1a1a2e; }
p { margin: 0; color: #666; }
input {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
}
button {
  padding: 0.75rem;
  background: #e67e22;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
}
button:disabled { opacity: 0.6; }
.error {
  background: #fee;
  color: #c00;
  padding: 0.5rem;
  border-radius: 4px;
}
</style>