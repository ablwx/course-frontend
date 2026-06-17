<template>
  <div>
    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="never">
      <el-row :gutter="16" align="middle">
        <el-col :span="8">
          <el-input v-model="keyword" placeholder="搜索课程名称..." prefix-icon="Search"
            clearable @keyup.enter="fetchCourses" @clear="fetchCourses" />
        </el-col>
        <el-col :span="4">
          <el-button type="primary" icon="Search" @click="fetchCourses">搜索</el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 课程列表 -->
    <div v-loading="loading" class="course-grid">
      <el-empty v-if="!loading && courses.length === 0" description="暂无课程" />
      <div v-for="course in courses" :key="course.id" class="course-card"
        @click="$router.push(`/courses/${course.id}`)">
        <div class="course-cover">
          <img v-if="course.cover" :src="course.cover" :alt="course.name" />
          <div v-else class="cover-placeholder">
            <el-icon size="48" color="#c0c4cc"><Reading /></el-icon>
          </div>
          <el-tag class="difficulty-tag" :type="difficultyType(course.difficulty)" size="small">
            {{ difficultyLabel(course.difficulty) }}
          </el-tag>
        </div>
        <div class="course-info">
          <h3 class="course-name">{{ course.name }}</h3>
          <p class="course-desc">{{ course.description || '暂无简介' }}</p>
          <div class="course-meta">
            <span><el-icon><Collection /></el-icon> {{ course.sessionCount }} 个开课计划</span>
            <span class="category">{{ course.categoryName }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[9, 18, 36]"
        layout="total, sizes, prev, pager, next"
        @change="fetchCourses" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCourses } from '@/api'

const keyword = ref('')
const courses = ref([])
const loading = ref(false)
const page = ref(1)
const pageSize = ref(9)
const total = ref(0)

async function fetchCourses() {
  loading.value = true
  try {
    const res = await getCourses({ pageNum: page.value, pageSize: pageSize.value, keyword: keyword.value })
    courses.value = res.data.records
    total.value = res.data.total
  } finally {
    loading.value = false
  }
}

function difficultyType(d) {
  return { BEGINNER: 'success', INTERMEDIATE: 'warning', ADVANCED: 'danger' }[d] || 'info'
}
function difficultyLabel(d) {
  return { BEGINNER: '入门', INTERMEDIATE: '进阶', ADVANCED: '高级' }[d] || '未知'
}

onMounted(fetchCourses)
</script>

<style scoped>
.search-card { margin-bottom: 20px; border-radius: 12px; }
.course-grid {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 20px; min-height: 300px;
}
.course-card {
  background: #fff; border-radius: 12px; overflow: hidden;
  cursor: pointer; transition: all .25s;
  box-shadow: 0 2px 8px rgba(0,0,0,.06);
}
.course-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0,0,0,.12); }
.course-cover { position: relative; height: 160px; background: #f0f2f5; }
.course-cover img { width: 100%; height: 100%; object-fit: cover; }
.cover-placeholder { height: 100%; display: flex; align-items: center; justify-content: center; }
.difficulty-tag { position: absolute; top: 10px; right: 10px; }
.course-info { padding: 16px; }
.course-name { font-size: 15px; font-weight: 600; color: #1a2038; margin-bottom: 8px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.course-desc { font-size: 13px; color: #909399; margin-bottom: 12px;
  overflow: hidden; text-overflow: ellipsis; display: -webkit-box;
  -webkit-line-clamp: 2; -webkit-box-orient: vertical; height: 38px; }
.course-meta { display: flex; justify-content: space-between; align-items: center;
  font-size: 12px; color: #b0b3bb; }
.course-meta .el-icon { vertical-align: -2px; margin-right: 3px; }
.category { background: #ecf5ff; color: #409eff; padding: 2px 8px; border-radius: 10px; }
.pagination { display: flex; justify-content: flex-end; margin-top: 20px; }
</style>
