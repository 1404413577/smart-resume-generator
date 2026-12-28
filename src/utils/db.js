import Dexie from 'dexie';

export const db = new Dexie('ResumeBuilderDB');

// 定义数据库架构
// resumes 表存储简历数据
// id: 主键
// updatedAt: 最后修改时间（以便于排序）
// data: 存储完整的简历 JSON 对象
// versions 表存储简历历史快照
db.version(1).stores({
  resumes: '++id, updatedAt, name',
  settings: 'key' // 存储全局设置，如主题、字体等
});

db.version(2).stores({
  resumes: '++id, updatedAt, name, createdAt',
  settings: 'key',
  versions: '++id, resumeId, createdAt'
});

const clone = (value) => JSON.parse(JSON.stringify(value));

/**
 * 保存简历到 IndexedDB
 * @param {Object} resumeData 简历内容
 * @param {number} id 简历ID（可选，如果不传则创建新简历）
 * @param {Object} meta 简历元数据（名称、模板、章节顺序）
 * @returns {Promise<number>} 返回保存后的简历ID
 */
export async function saveResumeToDB(resumeData, id = null, meta = {}) {
  const now = Date.now();
  const existing = id ? await db.resumes.get(id) : null;
  const resumeToSave = {
    name: meta.name || existing?.name || resumeData.personalInfo?.name || '未命名简历',
    updatedAt: now,
    createdAt: existing?.createdAt || now,
    template: meta.template ?? existing?.template ?? null,
    sectionOrder: meta.sectionOrder ?? existing?.sectionOrder ?? null,
    data: clone(resumeData)
  };

  if (id) {
    resumeToSave.id = id;
    await db.resumes.put(resumeToSave);
    return id;
  } else {
    return await db.resumes.add(resumeToSave);
  }
}

/**
 * 加载所有简历列表（仅包含元数据，不包含完整 data）
 */
export async function getResumeList() {
  const records = await db.resumes.toArray();
  return records
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .map(({ id, name, updatedAt, createdAt, template, sectionOrder }) => ({
      id,
      name,
      updatedAt,
      createdAt,
      template,
      sectionOrder
    }));
}

/**
 * 加载所有简历列表（包含完整 data，保留兼容）
 */
export async function getAllResumes() {
  const records = await db.resumes.toArray();
  return records.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

/**
 * 根据 ID 加载单个简历
 */
export async function getResumeById(id) {
  return await db.resumes.get(id);
}

/**
 * 更新简历元数据（重命名等）
 */
export async function updateResumeMeta(id, updates = {}) {
  const existing = await db.resumes.get(id);
  if (!existing) return null;
  const next = {
    ...existing,
    ...updates,
    updatedAt: updates.updatedAt ?? Date.now()
  };
  await db.resumes.put(next);
  return next;
}

/**
 * 删除简历及其历史版本
 */
export async function deleteResumeFromDB(id) {
  return await db.transaction('rw', db.resumes, db.versions, async () => {
    await db.resumes.delete(id);
    await db.versions.where('resumeId').equals(id).delete();
  });
}

/**
 * 保存简历历史快照
 */
export async function saveResumeVersion(resumeId, snapshot, meta = {}) {
  const record = {
    resumeId,
    createdAt: meta.createdAt || Date.now(),
    label: meta.label || '',
    name: meta.name || snapshot?.personalInfo?.name || '未命名简历',
    template: meta.template || null,
    sectionOrder: meta.sectionOrder || null,
    data: clone(snapshot)
  };
  return await db.versions.add(record);
}

/**
 * 读取某份简历的历史版本（按时间倒序）
 */
export async function getResumeVersions(resumeId, limit = 30) {
  if (!resumeId) return [];
  const list = await db.versions.where('resumeId').equals(resumeId).toArray();
  return list
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, limit);
}

/**
 * 读取单个历史版本
 */
export async function getResumeVersion(id) {
  return await db.versions.get(id);
}

/**
 * 删除单个历史版本
 */
export async function deleteResumeVersion(id) {
  return await db.versions.delete(id);
}

/**
 * 清理超出数量上限的历史版本
 */
export async function pruneResumeVersions(resumeId, max = 20) {
  if (!resumeId) return 0;
  const versions = await db.versions.where('resumeId').equals(resumeId).toArray();
  versions.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const stale = versions.slice(max);
  if (stale.length) {
    await db.versions.bulkDelete(stale.map(version => version.id));
  }
  return stale.length;
}

/**
 * 保存全局设置
 */
export async function saveSettings(key, value) {
  // 确保数据是可克隆的（处理 Proxy 等问题）
  const cleanValue = JSON.parse(JSON.stringify(value));
  return await db.settings.put({ key, value: cleanValue });
}

/**
 * 读取全局设置
 */
export async function getSettings(key) {
  const result = await db.settings.get(key);
  return result ? result.value : null;
}
