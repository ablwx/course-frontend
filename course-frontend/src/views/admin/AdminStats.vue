<template>
  <div>
    <!-- 概览卡片 -->
    <el-row :gutter="20" style="margin-bottom:24px">
      <el-col :span="8" v-for="item in statCards" :key="item.label">
        <el-card shadow="never" :style="`border-radius:12px;border-left:4px solid ${item.color}`">
          <div style="display:flex;align-items:center;gap:16px">
            <el-icon :size="40" :color="item.color"><component :is="item.icon" /></el-icon>
            <div>
              <div style="font-size:13px;color:#909399;margin-bottom:4px">{{ item.label }}</div>
              <div style="font-size:32px;font-weight:700;color:#1a2038" v-loading="loading">
                {{ item.value }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 导出 -->
    <el-card shadow="never" style="border-radius:12px">
      <template #header>
        <span style="font-weight:600;font-size:16px">数据导出</span>
      </template>
      <el-button type="success" icon="Download" @click="handleExport">
        导出全部选课记录（Excel）
      </el-button>
      <p style="color:#909399;font-size:13px;margin-top:12px">
        导出包含：学生信息、课程名称、开课计划、上课时间等字段
      </p>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getOverview, exportEnrollments } from '@/api'

const loading = ref(false)
const overview = ref({ userCount: 0, courseCount: 0, enrollmentCount: 0 })

const statCards = computed(() => [
  { label: '注册用户数', value: overview.value.userCount, color: '#409eff', icon: 'User' },
  { label: '上架课程数', value: overview.value.courseCount, color: '#67c23a', icon: 'Reading' },
  { label: '有效选课数', value: overview.value.enrollmentCount, color: '#e6a23c', icon: 'Collection' },
])

async function fetchOverview() {
  loading.value = true
  try {
    const res = await getOverview()
    overview.value = res.data
  } finally { loading.value = false }
}

function handleExport() {
  // 带 token 导出
  const token = localStorage.getItem('token')
  fetch('/api/export/enrollments', {
    headers: { Authorization: 'Bearer ' + token }
  }).then(res => res.blob()).then(blob => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '选课记录.xlsx'
    a.click()
    URL.revokeObjectURL(url)
  })
}

onMounted(fetchOverview)
</script>
