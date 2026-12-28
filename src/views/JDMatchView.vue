<template>
  <div class="jd-match-view">
    <div class="page-header">
      <div class="header-content">
        <div>
          <h1 class="page-title">
            <el-icon><Aim /></el-icon>
            JD 匹配与 ATS 检查
          </h1>
          <p class="page-description">
            粘贴目标岗位 JD，在本地分析关键词覆盖率和简历 ATS 友好度，不会上传到服务器。
          </p>
        </div>
      </div>
    </div>

    <div class="page-content">
      <div class="jd-layout">
        <section class="jd-input-panel">
          <h2>岗位描述（JD）</h2>
          <p class="panel-tip">
            粘贴岗位职责和任职要求，系统会提取技能关键词并与当前简历逐项对照。
          </p>
          <el-input
            v-model="jobDescription"
            type="textarea"
            :rows="16"
            resize="none"
            placeholder="例如：负责前端页面开发，熟悉 Vue3、TypeScript、Node.js，具备良好的沟通能力和团队协作能力..."
          />
          <div class="input-actions">
            <el-button type="primary" :icon="Aim" :loading="analyzing" @click="runAnalysis">
              开始分析
            </el-button>
            <el-button :icon="Refresh" @click="clearJd">清空</el-button>
          </div>
          <div class="resume-hint">
            当前简历：{{ resumeStore.currentResumeTitle }}
            <span v-if="analysis">· 简历文本约 {{ analysis.resumeTextLength }} 字</span>
          </div>
        </section>

        <section class="jd-result-panel">
          <div v-if="!analysis" class="empty-result">
            <el-icon class="empty-icon"><DocumentChecked /></el-icon>
            <h3>等待分析</h3>
            <p>粘贴 JD 后点击“开始分析”，即可查看关键词覆盖率、缺失关键词和 ATS 检查结果。</p>
          </div>

          <template v-else>
            <div class="score-card">
              <div class="score-header">
                <h2>关键词匹配度</h2>
                <span class="score-value">{{ analysis.score }}<small>/100</small></span>
              </div>
              <el-progress :percentage="analysis.score" :color="scoreColor" :stroke-width="10" />
              <p class="score-desc">{{ scoreLabel }}</p>
              <div class="score-stats">
                <span>识别关键词 {{ analysis.keywords.length }} 个</span>
                <span>已覆盖 {{ analysis.matched.length }} 个</span>
                <span>缺失 {{ analysis.missing.length }} 个</span>
              </div>
            </div>

            <div class="result-section">
              <div class="section-head">
                <h3>缺失关键词</h3>
                <el-button
                  v-if="analysis.missing.length"
                  size="small"
                  text
                  :icon="CopyDocument"
                  @click="copyMissing"
                >
                  复制
                </el-button>
              </div>
              <div v-if="analysis.missing.length" class="tag-list">
                <el-tag
                  v-for="item in analysis.missing"
                  :key="item.keyword"
                  type="danger"
                  effect="plain"
                >
                  {{ item.keyword }}
                </el-tag>
              </div>
              <p v-else class="muted">JD 中的关键词都已覆盖。</p>
            </div>

            <div class="result-section">
              <h3>已覆盖关键词</h3>
              <div v-if="analysis.matched.length" class="tag-list">
                <el-tag
                  v-for="item in analysis.matched"
                  :key="item.keyword"
                  type="success"
                  effect="plain"
                >
                  {{ item.keyword }}
                </el-tag>
              </div>
              <p v-else class="muted">还没有覆盖任何关键词。</p>
            </div>

            <div class="result-section">
              <h3>ATS 检查</h3>
              <div class="ats-list">
                <div
                  v-for="check in analysis.ats.checks"
                  :key="check.id"
                  class="ats-item"
                  :class="check.status"
                >
                  <el-icon class="ats-icon">
                    <component :is="atsStatusIcon(check.status)" />
                  </el-icon>
                  <div class="ats-body">
                    <div class="ats-label">
                      {{ check.label }}
                      <el-tag size="small" :type="atsStatusType(check.status)">
                        {{ atsStatusLabel(check.status) }}
                      </el-tag>
                    </div>
                    <div class="ats-detail">{{ check.detail }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="result-section">
              <h3>修改建议</h3>
              <ul class="suggestion-list">
                <li v-for="(suggestion, index) in analysis.suggestions" :key="index">
                  {{ suggestion }}
                </li>
              </ul>
              <div class="result-actions">
                <el-button type="primary" :icon="Edit" @click="goEdit('skills')">
                  去补充技能
                </el-button>
                <el-button :icon="DocumentChecked" @click="goEdit('workExperience')">
                  去优化经历
                </el-button>
              </div>
            </div>
          </template>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Aim,
  DocumentChecked,
  WarningFilled,
  CircleCheckFilled,
  CircleCloseFilled,
  InfoFilled,
  Refresh,
  CopyDocument,
  Edit
} from '@element-plus/icons-vue'
import { useResumeStore } from '@stores/resume'
import { analyzeJdMatch } from '@/domain/jdMatch'

const JD_STORAGE_KEY = 'resumeBuilderLastJd'
const resumeStore = useResumeStore()
const router = useRouter()

const jobDescription = ref('')
const analysis = ref(null)
const analyzing = ref(false)

const scoreColor = computed(() => {
  const score = analysis.value?.score ?? 0
  if (score >= 80) return '#67c23a'
  if (score >= 60) return '#e6a23c'
  return '#f56c6c'
})

const scoreLabel = computed(() => {
  const score = analysis.value?.score ?? 0
  if (score >= 80) return '关键词覆盖度很高，可以继续打磨经历描述。'
  if (score >= 60) return '关键词覆盖度中等，建议补充缺失的硬技能和业务关键词。'
  if (score > 0) return '关键词覆盖度偏低，建议对照缺失关键词补充简历内容。'
  return '还没有识别到有效关键词，请粘贴更完整的岗位描述。'
})

const atsStatusLabel = (status) => ({ pass: '通过', warn: '建议优化', fail: '缺失' }[status] || status)
const atsStatusType = (status) => ({ pass: 'success', warn: 'warning', fail: 'danger' }[status] || 'info')
const atsStatusIcon = (status) => {
  if (status === 'pass') return CircleCheckFilled
  if (status === 'fail') return CircleCloseFilled
  if (status === 'warn') return WarningFilled
  return InfoFilled
}

const runAnalysis = () => {
  if (!jobDescription.value.trim()) {
    ElMessage.warning('请先粘贴岗位描述')
    return
  }
  analyzing.value = true
  try {
    analysis.value = analyzeJdMatch(resumeStore.resumeData, jobDescription.value)
    try {
      localStorage.setItem(JD_STORAGE_KEY, jobDescription.value)
    } catch {
      // 忽略本地存储失败
    }
  } finally {
    analyzing.value = false
  }
}

const clearJd = () => {
  jobDescription.value = ''
  analysis.value = null
  try {
    localStorage.removeItem(JD_STORAGE_KEY)
  } catch {
    // 忽略本地存储失败
  }
}

const copyMissing = async () => {
  const text = analysis.value?.missing?.map(item => item.keyword).join('、') || ''
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('已复制缺失关键词')
  } catch {
    ElMessage.warning('复制失败，请手动选择关键词')
  }
}

const goEdit = (section) => {
  router.push({ path: '/', query: { module: section } })
}

onMounted(() => {
  try {
    const saved = localStorage.getItem(JD_STORAGE_KEY)
    if (saved) {
      jobDescription.value = saved
      analysis.value = analyzeJdMatch(resumeStore.resumeData, saved)
    }
  } catch {
    // 忽略本地存储失败
  }
})

watch(
  () => resumeStore.resumeData,
  () => {
    if (analysis.value && jobDescription.value.trim()) {
      analysis.value = analyzeJdMatch(resumeStore.resumeData, jobDescription.value)
    }
  },
  { deep: true }
)
</script>

<style scoped>
.jd-match-view {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.page-header {
  background: #ffffff;
  border-bottom: 1px solid #e4e7ed;
  padding: 22px 32px;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.page-description {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.page-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px 32px 40px;
}

.jd-layout {
  display: grid;
  grid-template-columns: minmax(320px, 5fr) minmax(420px, 7fr);
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
  align-items: start;
}

.jd-input-panel,
.jd-result-panel {
  background: #ffffff;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  padding: 20px;
}

.jd-input-panel h2,
.jd-result-panel h2 {
  margin: 0 0 8px;
  font-size: 16px;
  color: #303133;
}

.panel-tip {
  margin: 0 0 14px;
  color: #909399;
  font-size: 13px;
  line-height: 1.5;
}

.input-actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}

.resume-hint {
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
}

.empty-result {
  padding: 60px 20px;
  text-align: center;
  color: #909399;
}

.empty-icon {
  font-size: 42px;
  color: #c0c4cc;
  margin-bottom: 12px;
}

.empty-result h3 {
  margin: 0 0 8px;
  color: #606266;
  font-size: 16px;
}

.empty-result p {
  margin: 0 auto;
  max-width: 360px;
  font-size: 13px;
  line-height: 1.6;
}

.score-card {
  padding-bottom: 18px;
  border-bottom: 1px solid #f0f2f5;
}

.score-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.score-value {
  font-size: 30px;
  font-weight: 700;
  color: #303133;
}

.score-value small {
  font-size: 13px;
  font-weight: 400;
  color: #909399;
}

.score-desc {
  margin: 10px 0 0;
  color: #606266;
  font-size: 13px;
  line-height: 1.5;
}

.score-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 10px;
  font-size: 12px;
  color: #909399;
}

.result-section {
  padding-top: 18px;
}

.result-section h3 {
  margin: 0 0 10px;
  font-size: 14px;
  color: #303133;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.section-head h3 {
  margin: 0;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.muted {
  margin: 0;
  color: #909399;
  font-size: 13px;
}

.ats-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ats-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #f8f9fb;
}

.ats-icon {
  margin-top: 2px;
  font-size: 16px;
  flex-shrink: 0;
}

.ats-item.pass .ats-icon {
  color: #67c23a;
}

.ats-item.warn .ats-icon {
  color: #e6a23c;
}

.ats-item.fail .ats-icon {
  color: #f56c6c;
}

.ats-body {
  min-width: 0;
}

.ats-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #303133;
}

.ats-detail {
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.5;
  color: #606266;
}

.suggestion-list {
  margin: 0;
  padding-left: 20px;
  color: #606266;
  font-size: 13px;
  line-height: 1.8;
}

.result-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

@media (max-width: 960px) {
  .jd-layout {
    grid-template-columns: 1fr;
  }

  .page-header {
    padding: 18px 16px;
  }

  .page-content {
    padding: 16px;
  }
}
</style>
