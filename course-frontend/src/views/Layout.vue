<template>
  <el-container class="layout">
    <!-- 侧边栏 -->
    <el-aside width="220px" class="aside">
      <div class="logo">
        <el-icon size="22"><School /></el-icon>
        <span>选课平台</span>
      </div>
      <el-menu :default-active="$route.path" router background-color="#1a2038" text-color="#c0c4cc" active-text-color="#409eff">
        <el-menu-item index="/courses">
          <el-icon><Reading /></el-icon><span>课程列表</span>
        </el-menu-item>
        <el-menu-item index="/my-courses">
          <el-icon><Collection /></el-icon><span>我的选课</span>
        </el-menu-item>
        <template v-if="userStore.isAdmin">
          <el-divider style="border-color:#2a3150;margin:8px 0" />
          <div class="menu-group-title">管理员</div>
          <el-menu-item index="/admin/courses">
            <el-icon><Files /></el-icon><span>课程管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/users">
            <el-icon><User /></el-icon><span>用户管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/statistics">
            <el-icon><DataAnalysis /></el-icon><span>数据统计</span>
          </el-menu-item>
          <el-menu-item index="/admin/logs">
            <el-icon><Document /></el-icon><span>操作日志</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>

    <el-container>
      <!-- 顶部栏 -->
      <el-header class="header">
        <span class="page-title">{{ pageTitle }}</span>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" style="background:#409eff">
                {{ (userStore.userInfo?.nickname || 'U')[0] }}
              </el-avatar>
              <span>{{ userStore.userInfo?.nickname || userStore.userInfo?.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 主内容 -->
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const route = useRoute()

const titleMap = {
  '/courses': '课程列表',
  '/my-courses': '我的选课',
  '/admin/courses': '课程管理',
  '/admin/users': '用户管理',
  '/admin/statistics': '数据统计',
  '/admin/logs': '操作日志',
}
const pageTitle = computed(() => titleMap[route.path] || '在线教育选课平台')

function handleCommand(cmd) {
  if (cmd === 'logout') userStore.logout()
}
</script>

<style scoped>
.layout { height: 100vh; }
.aside { background: #1a2038; display: flex; flex-direction: column; }
.logo {
  height: 60px; display: flex; align-items: center; gap: 10px;
  padding: 0 20px; color: #fff; font-size: 17px; font-weight: 600;
  border-bottom: 1px solid #2a3150;
}
.menu-group-title {
  font-size: 11px; color: #555e7a; padding: 4px 20px; letter-spacing: 1px; text-transform: uppercase;
}
.el-menu { border: none; flex: 1; }
.header {
  height: 60px; background: #fff; border-bottom: 1px solid #e8ecf0;
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 24px;
}
.page-title { font-size: 17px; font-weight: 600; color: #1a2038; }
.header-right { display: flex; align-items: center; }
.user-info { display: flex; align-items: center; gap: 8px; cursor: pointer; color: #333; }
.main { padding: 20px; background: #f5f7fa; overflow-y: auto; }
</style>
