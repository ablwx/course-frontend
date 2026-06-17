<template>
  <div>
    <el-card shadow="never" style="border-radius:12px">
      <template #header>
        <span style="font-weight:600;font-size:16px">我的选课记录</span>
      </template>

      <el-table :data="enrollments" v-loading="loading" stripe>
        <el-table-column label="课程名称" prop="courseName" min-width="160" />
        <el-table-column label="开课计划" prop="sessionName" min-width="160" />
        <el-table-column label="上课方式" width="100">
          <template #default="{ row }">
            <el-tag :type="row.courseType === 'ONLINE' ? 'primary' : 'warning'" size="small">
              {{ row.courseType === 'ONLINE' ? '线上' : '线下' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="上课时间" width="180">
          <template #default="{ row }">
            {{ weekdayLabel(row.weekday) }} {{ row.startTime }} - {{ row.endTime }}
          </template>
        </el-table-column>
        <el-table-column label="日期范围" width="200">
          <template #default="{ row }">
            {{ row.startDate }} 至 {{ row.endDate }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-popconfirm title="确定要退课吗？" @confirm="handleDrop(row.sessionId)">
              <template #reference>
                <el-button type="danger" size="small" link>退课</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <el-empty v-if="!loading && enrollments.length === 0" description="暂未选课，去课程列表看看吧" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { drop, getCourseDetail } from '@/api'
import request from '@/utils/request'

const enrollments = ref([])
const loading = ref(false)

async function fetchMyEnrollments() {
  loading.value = true
  try {
    // 通过查询当前用户选课情况（后端可扩展，这里先用已有接口组装）
    const res = await request.get('/enrollments/my')
    enrollments.value = res.data || []
  } catch {
    // 若接口未实现，给出提示
    enrollments.value = []
  } finally {
    loading.value = false
  }
}

async function handleDrop(sessionId) {
  await drop(sessionId)
  ElMessage.success('退课成功')
  fetchMyEnrollments()
}

function weekdayLabel(w) {
  return ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'][w] || ''
}

onMounted(fetchMyEnrollments)
</script>
