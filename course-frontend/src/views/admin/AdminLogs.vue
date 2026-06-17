<template>
  <div>
    <el-card shadow="never" style="border-radius:12px">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-weight:600;font-size:16px">操作日志</span>
          <el-select v-model="limit" style="width:120px" @change="fetchLogs">
            <el-option label="最近20条" :value="20" />
            <el-option label="最近50条" :value="50" />
            <el-option label="最近100条" :value="100" />
          </el-select>
        </div>
      </template>

      <el-table :data="logs" v-loading="loading" stripe>
        <el-table-column label="ID" prop="id" width="70" />
        <el-table-column label="操作人" prop="username" width="110" />
        <el-table-column label="操作描述" prop="operation" width="130">
          <template #default="{ row }">
            <el-tag size="small" type="primary">{{ row.operation }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="方法" prop="method" min-width="220" show-overflow-tooltip />
        <el-table-column label="参数" prop="params" min-width="160" show-overflow-tooltip />
        <el-table-column label="IP" prop="ip" width="130" />
        <el-table-column label="耗时" width="90">
          <template #default="{ row }">
            <span :style="row.spendTime > 500 ? 'color:#f56c6c' : 'color:#67c23a'">
              {{ row.spendTime }}ms
            </span>
          </template>
        </el-table-column>
        <el-table-column label="时间" prop="createTime" width="160" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getLogs } from '@/api'

const logs = ref([])
const loading = ref(false)
const limit = ref(20)

async function fetchLogs() {
  loading.value = true
  try {
    const res = await getLogs(limit.value)
    logs.value = res.data
  } finally { loading.value = false }
}

onMounted(fetchLogs)
</script>
