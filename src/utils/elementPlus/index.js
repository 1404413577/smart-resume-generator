// src/utils/elementPlus/index.js
// Element Plus 按需加载配置

import {
  ElDialog,
  ElButton,
  ElButtonGroup,
  ElCol,
  ElRow,
  ElInputNumber,
  ElProgress,
  ElRadioButton,
  ElRadioGroup,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElCheckbox,
  ElSwitch,
  ElSlider,
  ElDatePicker,
  ElColorPicker,
  ElIcon,
  ElTag,
  ElUpload,
  ElDrawer,
  ElTooltip
} from 'element-plus'

// 按需加载的 Element Plus 组件
export const ELEMENT_COMPONENTS = [
  ElDialog,
  ElButton,
  ElButtonGroup,
  ElCol,
  ElRow,
  ElInputNumber,
  ElProgress,
  ElRadioButton,
  ElRadioGroup,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElCheckbox,
  ElSwitch,
  ElSlider,
  ElDatePicker,
  ElColorPicker,
  ElIcon,
  ElTag,
  ElUpload,
  ElDrawer,
  ElTooltip
]

/**
 * 注册 Element Plus 按需加载的组件
 * @param {App} app - Vue 应用实例
 */
export function registerElementComponents(app) {
  ELEMENT_COMPONENTS.forEach(component => {
    if (component.name) {
      app.component(component.name, component)
    }
  })
}
