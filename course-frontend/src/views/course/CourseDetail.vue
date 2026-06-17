<template>
  <div v-loading="loading">
    <el-button icon="ArrowLeft" @click="$router.back()" style="margin-bottom:16px">返回</el-button>

    <el-row :gutter="24" v-if="course">
      <!-- 左：课程信息 -->
      <el-col :span="16">
        <el-card shadow="never" style="border-radius:12px;margin-bottom:20px">
          <div class="course-header">
            <div class="course-cover">
              <img v-if="course.cover" :src="course.cover" />
              <div v-else class="cover-placeholder"><el-icon size="64" color="#ddd"><Reading /></el-icon></div>
            </div>
            <div class="course-meta">
              <el-tag size="small">{{ course.categoryName }}</el-tag>
              <el-tag size="small" :type="difficultyType(course.difficulty)" style="margin-left:8px">
                {{ difficultyLabel(course.difficulty) }}
              </el-tag>
              <h1>{{ course.name }}</h1>
              <p class="desc">{{ course.description || '暂无简介' }}</p>
            </div>
          </div>
        </el-card>

        <!-- 章节列表 -->
        <el-card shadow="never" style="border-radius:12px">
          <template #header><span style="font-weight:600">课程章节</span></template>
          <el-empty v-if="chapters.length === 0" description="暂无章节" />
          <el-collapse v-else v-model="activeChapter">
            <el-collapse-item v-for="ch in chapters" :key="ch.id" :name="ch.id" :title="`第${ch.sort}章  ${ch.title}`">
              <div v-if="lessonMap[ch.id]">
                <div v-for="lesson in lessonMap[ch.id]" :key="lesson.id" class="lesson-item">
                  <el-icon><VideoPlay /></el-icon>
                  <span>{{ lesson.title }}</span>
                  <span class="duration">{{ formatDuration(lesson.duration) }}</span>
                  <el-tag v-if="lesson.isFree" size="small" type="success" style="margin-left:8px">免费</el-tag>
                </div>
              </div>
              <div v-else class="loading-lessons">
                <el-button link @click="fetchLessons(ch.id)">加载课时</el-button>
              </div>
            </el-collapse-item>
          </el-collapse>
        </el-card>
      </el-col>

      <!-- 右：开课计划+选课 -->
      <el-col :span="8">
        <el-card shadow="never" style="border-radius:12px;position:sticky;top:20px">
          <template #header><span style="font-weight:600">开课计划</span></template>
          <el-empty v-if="course.sessions?.length === 0" description="暂无开课计划" />
          <div v-for="s in course.sessions" :key="s.id" class="session-card">
            <div class="session-name">{{ s.sessionName }}</div>
            <div class="session-info">
              <div><el-icon><Calendar /></el-icon> {{ weekdayLabel(s.weekday) }}
                {{ s.startTime }} - {{ s.endTime }}</div>
              <div><el-icon><Clock /></el-icon> {{ s.startDate }} 至 {{ s.endDate }}</div>
              <div><el-icon><User /></el-icon>
                <span :class="s.selectedCount >= s.capacity ? 'full' : ''">
                  {{ s.selectedCount }}/{{ s.capacity }}
                </span>
                <el-tag v-if="s.selectedCount >= s.capacity" type="danger" size="small" style="margin-left:6px">已满</el-tag>
              </div>
              <div>
                <el-tag size="small" :type="s.courseType === 'ONLINE' ? 'primary' : 'warning'">
                  {{ s.courseType === 'ONLINE' ? '线上' : '线下' }}
                </el-tag>
              </div>
            </div>
            <el-button
              type="primary" size="small" style="width:100%;margin-top:10px"
              :disabled="s.selectedCount >= s.capacity || enrolledIds.has(s.id)"
              :loading="enrollingId === s.id"
              @click="handleEnroll(s.id)">
              {{ enrolledIds.has(s.id) ? '已选' : s.selectedCount >= s.capacity ? '已满' : '立即选课' }}
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getCourseDetail, getChapters, getLessons, enroll } from '@/api'

const route = useRoute()
const id = route.params.id
const loading = ref(false)
const course = ref(null)
const chapters = ref([])
const lessonMap = ref({})
const activeChapter = ref([])
const enrolledIds = ref(new Set())
const enrollingId = ref(null)

async function fetchDetail() {
  loading.value = true
  try {
    const res = await getCourseDetail(id)
    course.value = res.data
    await fetchChapters()
  } finally {
    loading.value = false
  }
}

async function fetchChapters() {
  const res = await getChapters(id)
  chapters.value = res.data
  // 自动展开第一章并加载课时
  if (chapters.value.length > 0) {
    activeChapter.value = [chapters.value[0].id]
    await fetchLessons(chapters.value[0].id)
  }
}

async function fetchLessons(chapterId) {
  const res = await getLessons(chapterId)
  lessonMap.value[chapterId] = res.data
}

async function handleEnroll(sessionId) {
  enrollingId.value = sessionId
  try {
    await enroll({ sessionId })
    enrolledIds.value.add(sessionId)
    ElMessage.success('选课成功！')
    // 刷新人数
    const res = await getCourseDetail(id)
    course.value = res.data
  } finally {
    enrollingId.value = null
  }
}

function difficultyType(d) {
  return { BEGINNER: 'success', INTERMEDIATE: 'warning', ADVANCED: 'danger' }[d] || 'info'
}
function difficultyLabel(d) {
  return { BEGINNER: '入门', INTERMEDIATE: '进阶', ADVANCED: '高级' }[d] || ''
}
function weekdayLabel(w) {
  return ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'][w] || ''
}
function formatDuration(s) {
  if (!s) return ''
  const m = Math.floor(s / 60)
  return m > 0 ? `${m}分钟` : `${s}秒`
}

onMounted(fetchDetail)
</script>

<style scoped>
.course-header { display: flex; gap: 20px; }
.course-cover { width: 200px; height: 140px; flex-shrink: 0; border-radius: 8px; overflow: hidden; background: #f5f7fa; }
.course-cover img { width: 100%; height: 100%; object-fit: cover; }
.cover-placeholder { height: 100%; display: flex; align-items: center; justify-content: center; }
.course-meta h1 { font-size: 20px; margin: 10px 0 8px; color: #1a2038; }
.desc { color: #606266; font-size: 14px; line-height: 1.7; }
.lesson-item {
  display: flex; align-items: center; gap: 8px; padding: 10px 12px;
  border-radius: 8px; font-size: 14px; color: #333;
}
.lesson-item:hover { background: #f5f7fa; }
.lesson-item .el-icon { color: #409eff; }
.duration { margin-left: auto; color: #909399; font-size: 12px; }
.loading-lessons { text-align: center; padding: 12px; }
.session-card { border: 1px solid #ebeef5; border-radius: 10px; padding: 14px; margin-bottom: 14px; }
.session-name { font-weight: 600; font-size: 14px; margin-bottom: 10px; color: #1a2038; }
.session-info > div { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #606266; margin-bottom: 6px; }
.session-info .el-icon { color: #909399; }
.full { color: #f56c6c; }
</style>
