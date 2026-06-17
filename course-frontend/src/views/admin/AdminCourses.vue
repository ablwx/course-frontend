<template>
  <div>
    <el-card shadow="never" style="border-radius:12px">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-weight:600;font-size:16px">课程管理</span>
          <el-button type="primary" icon="Plus" @click="openDialog()">新增课程</el-button>
        </div>
      </template>

      <!-- 搜索 -->
      <el-row :gutter="12" style="margin-bottom:16px">
        <el-col :span="6">
          <el-input v-model="keyword" placeholder="搜索课程名称" clearable @keyup.enter="fetchCourses" />
        </el-col>
        <el-col :span="3">
          <el-button type="primary" @click="fetchCourses">搜索</el-button>
        </el-col>
      </el-row>

      <el-table :data="courses" v-loading="loading" stripe>
        <el-table-column label="ID" prop="id" width="70" />
        <el-table-column label="课程名称" prop="name" min-width="160" />
        <el-table-column label="分类" prop="categoryName" width="100" />
        <el-table-column label="难度" width="90">
          <template #default="{ row }">
            <el-tag :type="diffType(row.difficulty)" size="small">{{ diffLabel(row.difficulty) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="开课数" prop="sessionCount" width="80" align="center" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" prop="createTime" width="160" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button size="small" link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button size="small" link type="primary" @click="openSessionDialog(row)">开课计划</el-button>
            <el-popconfirm title="确定删除？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button size="small" link type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div style="display:flex;justify-content:flex-end;margin-top:16px">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize"
          :total="total" layout="total, prev, pager, next" @change="fetchCourses" />
      </div>
    </el-card>

    <!-- 课程表单弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editId ? '编辑课程' : '新增课程'" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="课程名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="分类" prop="categoryId">
          <el-select v-model="form.categoryId" style="width:100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="难度">
          <el-select v-model="form.difficulty" style="width:100%">
            <el-option label="入门" value="BEGINNER" />
            <el-option label="进阶" value="INTERMEDIATE" />
            <el-option label="高级" value="ADVANCED" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">上架</el-radio>
            <el-radio :label="0">下架</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 开课计划弹窗 -->
    <el-dialog v-model="sessionDialogVisible" :title="`${currentCourse?.name} — 开课计划`" width="600px">
      <el-button type="primary" size="small" icon="Plus" style="margin-bottom:12px"
        @click="openAddSession">新增开课计划</el-button>
      <div v-for="s in currentSessions" :key="s.id" class="session-item">
        <div>
          <strong>{{ s.sessionName }}</strong>
          <el-tag size="small" style="margin-left:8px">{{ weekdayLabel(s.weekday) }} {{ s.startTime }}-{{ s.endTime }}</el-tag>
        </div>
        <div style="color:#909399;font-size:12px;margin-top:4px">
          {{ s.startDate }} 至 {{ s.endDate }} · {{ s.selectedCount }}/{{ s.capacity }}人
        </div>
        <el-popconfirm title="确定删除该开课计划？" @confirm="handleDeleteSession(s.id)">
          <template #reference>
            <el-button size="small" link type="danger" style="position:absolute;right:12px;top:12px">删除</el-button>
          </template>
        </el-popconfirm>
      </div>
      <el-empty v-if="currentSessions.length === 0" description="暂无开课计划" />
    </el-dialog>

    <!-- 新增开课计划弹窗 -->
    <el-dialog v-model="addSessionVisible" title="新增开课计划" width="500px">
      <el-form ref="sessionFormRef" :model="sessionForm" label-width="90px">
        <el-form-item label="计划名称" :rules="[{required:true}]">
          <el-input v-model="sessionForm.sessionName" />
        </el-form-item>
        <el-form-item label="教师ID" :rules="[{required:true}]">
          <el-input-number v-model="sessionForm.teacherId" :min="1" style="width:100%" />
        </el-form-item>
        <el-form-item label="上课方式">
          <el-select v-model="sessionForm.courseType" style="width:100%">
            <el-option label="线上" value="ONLINE" />
            <el-option label="线下" value="OFFLINE" />
          </el-select>
        </el-form-item>
        <el-form-item label="最大容量">
          <el-input-number v-model="sessionForm.capacity" :min="1" style="width:100%" />
        </el-form-item>
        <el-form-item label="星期几">
          <el-select v-model="sessionForm.weekday" style="width:100%">
            <el-option v-for="i in 7" :key="i" :label="['周一','周二','周三','周四','周五','周六','周日'][i-1]" :value="i" />
          </el-select>
        </el-form-item>
        <el-form-item label="上课时间">
          <el-time-picker v-model="sessionForm.startTime" format="HH:mm:ss" value-format="HH:mm:ss"
            placeholder="开始时间" style="width:48%" />
          <span style="margin:0 4px">-</span>
          <el-time-picker v-model="sessionForm.endTime" format="HH:mm:ss" value-format="HH:mm:ss"
            placeholder="结束时间" style="width:48%" />
        </el-form-item>
        <el-form-item label="开课日期">
          <el-date-picker v-model="sessionForm.startDate" type="date" value-format="YYYY-MM-DD"
            placeholder="开始日期" style="width:48%" />
          <span style="margin:0 4px">-</span>
          <el-date-picker v-model="sessionForm.endDate" type="date" value-format="YYYY-MM-DD"
            placeholder="结束日期" style="width:48%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addSessionVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAddSession">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getCourses, getCategories, addCourse, updateCourse, deleteCourse,
         getCourseDetail, addSession, deleteSession } from '@/api'

const courses = ref([])
const categories = ref([])
const loading = ref(false)
const keyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 课程弹窗
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref()
const form = ref({ name: '', categoryId: null, difficulty: 'BEGINNER', status: 1, description: '' })
const rules = {
  name: [{ required: true, message: '请输入课程名称' }],
  categoryId: [{ required: true, message: '请选择分类' }]
}

// 开课计划弹窗
const sessionDialogVisible = ref(false)
const currentCourse = ref(null)
const currentSessions = ref([])
const addSessionVisible = ref(false)
const sessionFormRef = ref()
const sessionForm = ref({ sessionName: '', teacherId: 1, courseType: 'ONLINE', capacity: 30,
  weekday: 1, startTime: '08:00:00', endTime: '10:00:00', startDate: '', endDate: '' })

async function fetchCourses() {
  loading.value = true
  try {
    const res = await getCourses({ pageNum: page.value, pageSize: pageSize.value, keyword: keyword.value })
    courses.value = res.data.records
    total.value = res.data.total
  } finally { loading.value = false }
}

function openDialog(row) {
  editId.value = row?.id || null
  form.value = row
    ? { name: row.name, categoryId: row.categoryId, difficulty: row.difficulty, status: row.status, description: row.description }
    : { name: '', categoryId: null, difficulty: 'BEGINNER', status: 1, description: '' }
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value.validate()
  submitting.value = true
  try {
    if (editId.value) await updateCourse(editId.value, form.value)
    else await addCourse(form.value)
    ElMessage.success('操作成功')
    dialogVisible.value = false
    fetchCourses()
  } finally { submitting.value = false }
}

async function handleDelete(id) {
  await deleteCourse(id)
  ElMessage.success('删除成功')
  fetchCourses()
}

async function openSessionDialog(row) {
  currentCourse.value = row
  const res = await getCourseDetail(row.id)
  currentSessions.value = res.data.sessions || []
  sessionDialogVisible.value = true
}

function openAddSession() {
  sessionForm.value = { sessionName: '', teacherId: 1, courseType: 'ONLINE', capacity: 30,
    weekday: 1, startTime: '08:00:00', endTime: '10:00:00', startDate: '', endDate: '',
    courseId: currentCourse.value.id }
  addSessionVisible.value = true
}

async function handleAddSession() {
  submitting.value = true
  try {
    await addSession({ ...sessionForm.value, courseId: currentCourse.value.id })
    ElMessage.success('添加成功')
    addSessionVisible.value = false
    openSessionDialog(currentCourse.value)
  } finally { submitting.value = false }
}

async function handleDeleteSession(id) {
  await deleteSession(id)
  ElMessage.success('删除成功')
  openSessionDialog(currentCourse.value)
}

function diffType(d) { return { BEGINNER: 'success', INTERMEDIATE: 'warning', ADVANCED: 'danger' }[d] || 'info' }
function diffLabel(d) { return { BEGINNER: '入门', INTERMEDIATE: '进阶', ADVANCED: '高级' }[d] || '' }
function weekdayLabel(w) { return ['','周一','周二','周三','周四','周五','周六','周日'][w] || '' }

onMounted(async () => {
  const res = await getCategories()
  categories.value = res.data
  fetchCourses()
})
</script>

<style scoped>
.session-item {
  position: relative; border: 1px solid #ebeef5; border-radius: 8px;
  padding: 12px; margin-bottom: 10px;
}
</style>
