# 在线教育选课平台

> Spring Boot 2.7 + Vue3 + MyBatis Plus + Spring Security + JWT

---

## 技术栈

| 层级 | 技术 |
|---|---|
| 后端 | Spring Boot 2.7.18 / Java 8 / MyBatis Plus 3.5.5 |
| 安全 | Spring Security + JWT (jjwt 0.11.5) |
| 数据库 | MySQL 5.5+ |
| 前端 | Vue 3 + Vite + Element Plus |
| 接口文档 | SpringDoc OpenAPI 1.7 (Swagger UI) |
| Excel导出 | EasyExcel 3.3.2 |

---

## 项目结构

```
course-selection-system/   ← 后端
course-frontend/           ← 前端
```

---

## 启动步骤

### 1. 数据库初始化

```sql
-- 在 MySQL 5.5 中执行
source init.sql
```

文件位置：`course-selection-system/src/main/resources/init.sql`

### 2. 修改数据库配置

编辑 `src/main/resources/application.yml`：

```yaml
datasource:
  url: jdbc:mysql://localhost:3306/course_system?useUnicode=true&characterEncoding=utf-8&useSSL=false
  username: root
  password: 你的密码
```

### 3. 启动后端

```bash
cd course-selection-system
mvn spring-boot:run
```

或在 IDEA 中直接运行 `CourseApplication.java`

后端地址：http://localhost:8080/api
Swagger：http://localhost:8080/api/swagger-ui.html

### 4. 启动前端

```bash
cd course-frontend
npm install
npm run dev
```

前端地址：http://localhost:3000

---

## 默认账号

| 账号 | 密码 | 角色 |
|---|---|---|
| admin | admin123 | 管理员 |

---

## 核心功能

- **RBAC 权限体系**：管理员 / 教师 / 学生三种角色，细粒度权限控制
- **JWT 认证**：无状态登录，Token 有效期 24 小时
- **选课防冲突**：时间冲突检测算法（星期 + 日期范围 + 时间段三重判断）
- **乐观锁防超卖**：`@Version` 注解保证并发选课安全
- **AOP 操作日志**：`@Log` 注解自动记录操作人、方法、参数、耗时
- **Excel 导出**：EasyExcel 一键导出选课记录

---

## 接口说明

| 模块 | 接口前缀 |
|---|---|
| 认证 | /auth/login, /auth/register |
| 课程 | /courses |
| 开课计划 | /sessions |
| 选课 | /enrollments |
| 用户 | /users |
| 章节/课时 | /chapters, /lessons |
| 统计 | /statistics |
| 导出 | /export |
