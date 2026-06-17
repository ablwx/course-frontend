<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-header">
        <el-icon size="36" color="#409eff"><School /></el-icon>
        <h2>在线教育选课平台</h2>
        <p>Course Selection System</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" size="large">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码"
            prefix-icon="Lock" show-password @keyup.enter="handleLogin" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        还没有账号？
        <el-link type="primary" @click="$router.push('/register')">立即注册</el-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)

const form = ref({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  await formRef.value.validate()
  loading.value = true
  try {
    await userStore.login(form.value)
    ElMessage.success('登录成功')
    router.push('/courses')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh; background: linear-gradient(135deg, #1a2038 0%, #2d3561 100%);
  display: flex; align-items: center; justify-content: center;
}
.login-box {
  width: 400px; background: #fff; border-radius: 16px;
  padding: 48px 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}
.login-header { text-align: center; margin-bottom: 36px; }
.login-header h2 { font-size: 22px; color: #1a2038; margin: 12px 0 4px; }
.login-header p { color: #909399; font-size: 13px; }
.login-btn { width: 100%; height: 44px; font-size: 16px; }
.login-footer { text-align: center; color: #909399; font-size: 14px; }
</style>
