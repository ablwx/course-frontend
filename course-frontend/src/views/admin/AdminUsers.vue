<template>
  <div>
    <el-card shadow="never" style="border-radius:12px">
      <template #header>
        <span style="font-weight:600;font-size:16px">用户管理</span>
      </template>

      <el-row :gutter="12" style="margin-bottom:16px">
        <el-col :span="6">
          <el-input v-model="keyword" placeholder="搜索用户名" clearable @keyup.enter="fetchUsers" />
        </el-col>
        <el-col :span="3">
          <el-button type="primary" @click="fetchUsers">搜索</el-button>
        </el-col>
      </el-row>

      <el-table :data="users" v-loading="loading" stripe>
        <el-table-column label="ID" prop="id" width="70" />
        <el-table-column label="用户名" prop="username" width="130" />
        <el-table-column label="昵称" prop="nickname" width="130" />
        <el-table-column label="手机" prop="phone" width="130" />
        <el-table-column label="邮箱" prop="email" min-width="160" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-popconfirm
              :title="row.status === 1 ? '确定禁用该用户？' : '确定启用该用户？'"
              @confirm="handleToggleStatus(row)">
              <template #reference>
                <el-button size="small" link :type="row.status === 1 ? 'danger' : 'success'">
                  {{ row.status === 1 ? '禁用' : '启用' }}
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div style="display:flex;justify-content:flex-end;margin-top:16px">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize"
          :total="total" layout="total, prev, pager, next" @change="fetchUsers" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getUsers, updateUserStatus } from '@/api'

const users = ref([])
const loading = ref(false)
const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

async function fetchUsers() {
  loading.value = true
  try {
    const res = await getUsers({ pageNum: page.value, pageSize: pageSize.value, keyword: keyword.value })
    users.value = res.data.records
    total.value = res.data.total
  } finally { loading.value = false }
}

async function handleToggleStatus(row) {
  const newStatus = row.status === 1 ? 0 : 1
  await updateUserStatus(row.id, newStatus)
  ElMessage.success('操作成功')
  fetchUsers()
}

onMounted(fetchUsers)
</script>
