<template>
  <div class="editor-header">
    <div class="left">
      <div class="title">
        <Input
          class="title-input"
          ref="titleInputRef"
          v-model:value="titleValue"
          @blur="handleUpdateTitle()"
          v-if="editingTitle"
        ></Input>
        <div class="title-text" @click="startEditTitle()" :title="title" v-else>
          {{ title }}
        </div>
      </div>
    </div>

    <div class="right">
      <div class="group-menu-item">
        <div
          class="menu-item"
          v-tooltip="'幻灯片放映（F5）'"
          @click="enterScreening()"
        >
          <i-icon-park-outline:ppt class="icon" />
        </div>
        <Popover trigger="click" center>
          <template #content>
            <PopoverMenuItem
              class="popover-menu-item"
              @click="enterScreeningFromStart()"
              ><i-icon-park-outline:slide-two class="icon" />
              从头开始</PopoverMenuItem
            >
            <PopoverMenuItem class="popover-menu-item" @click="enterScreening()"
              ><i-icon-park-outline:ppt class="icon" />
              从当前页开始</PopoverMenuItem
            >
          </template>
          <div class="arrow-btn">
            <i-icon-park-outline:down class="arrow" />
          </div>
        </Popover>
      </div>

      <el-button type="success" @click="onSave">
        <FileInput
          accept="application/vnd.openxmlformats-officedocument.presentationml.presentation"
          @change="
            (files) => {
              importPPTXFile(files);
              mainMenuVisible = false;
            }
          "
        >
          <div class="fck-import">导入pptx文件</div>
        </FileInput>
      </el-button>
      <!-- <div
        class="menu-item"
        v-tooltip="'导出'"
        @click="setDialogForExport('pptx')"
      >
        <i-icon-park-outline:download class="icon" />
      </div> -->
      <el-button type="primary" @click="onSave">保存</el-button>
    </div>

    <Drawer
      :width="320"
      v-model:visible="hotkeyDrawerVisible"
      placement="right"
    >
      <HotkeyDoc />
      <template v-slot:title>快捷操作</template>
    </Drawer>

    <FullscreenSpin :loading="exporting" tip="正在导入..." />
  </div>
</template>

<script lang="ts" setup>
import { nextTick, ref, useTemplateRef } from "vue";
import { storeToRefs } from "pinia";
import { useMainStore, useSlidesStore } from "@/store";
import useScreening from "@/hooks/useScreening";
import useImport from "@/hooks/useImport";
import type { DialogForExportTypes } from "@/types/export";

import HotkeyDoc from "./HotkeyDoc.vue";
import FileInput from "@/components/FileInput.vue";
import FullscreenSpin from "@/components/FullscreenSpin.vue";
import Drawer from "@/components/Drawer.vue";
import Input from "@/components/Input.vue";
import Popover from "@/components/Popover.vue";
import PopoverMenuItem from "@/components/PopoverMenuItem.vue";
import useUploadFirstPpt from "@/hooks/useUploadFirstPpt.js";
import { base64ToFile } from "@/utils/baseUtils.js";
import { apiCommon } from "@/api/apiServer/index.js";
import useQuery from "@/hooks/useQuery.js";
import message from "@/utils/message.js";
import { savePPTtoS3 } from "@/utils/SaveUtils.js";

const mainStore = useMainStore();
const slidesStore = useSlidesStore();
const { title, slides } = storeToRefs(slidesStore);
const { enterScreening, enterScreeningFromStart } = useScreening();
const { importSpecificFile, importPPTXFile, importJSON, exporting } =
  useImport();
const { getFirstPPT } = useUploadFirstPpt();
const { id: courseId } = useQuery<{ id: string }>();

const mainMenuVisible = ref(false);
const hotkeyDrawerVisible = ref(false);
const editingTitle = ref(false);
const titleValue = ref("");
const titleInputRef =
  useTemplateRef<InstanceType<typeof Input>>("titleInputRef");

const startEditTitle = () => {
  titleValue.value = title.value;
  editingTitle.value = true;
  nextTick(() => titleInputRef.value?.focus());
};

const handleUpdateTitle = () => {
  slidesStore.setTitle(titleValue.value);
  editingTitle.value = false;
};

const goLink = (url: string) => {
  window.open(url);
  mainMenuVisible.value = false;
};

const setDialogForExport = (type: DialogForExportTypes) => {
  mainStore.setDialogForExport(type);
  mainMenuVisible.value = false;
};

const onSave = async () => {
  const content = JSON.stringify(slides.value);
  const hasIfr = slides.value[0].elements.some(
    (ele: any) => ele.type === "iframe"
  );
  console.log(hasIfr);
  let cover_url = "";
  const base64String = await getFirstPPT();
  console.log("base64String >>> ", base64String);
  const file = base64ToFile(base64String, "cover_url.png");
  console.log("file >>> ", file);
  const resp = await apiCommon.uploadFile(file);
  if (resp.code === 200) {
    cover_url = resp.data.full_path;
  }

  if (!courseId) {
    return message.error("课程ID不存在");
  }
  console.log("asdw", content);

  try {
    savePPTtoS3(+courseId, content, cover_url);
  } catch (error) {
    console.log(error);
  }
};
</script>

<style lang="scss" scoped>
.editor-header {
  background-color: #fff;
  user-select: none;
  border-bottom: 1px solid $borderColor;
  display: flex;
  justify-content: space-between;
  padding: 0 5px;
}
.left,
.right {
  display: flex;
  justify-content: center;
  align-items: center;
}
.menu-item {
  height: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  padding: 0 10px;
  border-radius: $borderRadius;
  cursor: pointer;

  .icon {
    font-size: 18px;
    color: #666;
  }
  .text {
    width: 18px;
    text-align: center;
    font-size: 17px;
  }
  .ai {
    background: linear-gradient(270deg, #d897fd, #33bcfc);
    background-clip: text;
    color: transparent;
    font-weight: 700;
  }

  &:hover {
    background-color: #f1f1f1;
  }
}
.popover-menu-item {
  display: flex;
  padding: 8px 10px;

  .icon {
    font-size: 18px;
    margin-right: 10px;
  }
}
.statement {
  font-size: 12px;
  color: #999;
  padding: 8px 10px;
  font-style: italic;
}
.main-menu {
  width: 300px;
}
.ai-menu {
  background: linear-gradient(270deg, #f8edff, #d4f1ff);
  color: $themeColor;
  border-radius: $borderRadius;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  cursor: pointer;

  .icon {
    font-size: 22px;
    margin-right: 16px;
  }
  .aippt-content {
    display: flex;
    flex-direction: column;
  }
  .aippt {
    font-weight: 700;
    font-size: 16px;

    span {
      background: linear-gradient(270deg, #d897fd, #33bcfc);
      background-clip: text;
      color: transparent;
    }
  }
  .aippt-subtitle {
    font-size: 12px;
    color: #777;
    margin-top: 5px;
  }
}

.import-section {
  padding: 5px 0;

  .import-label {
    font-size: 12px;
    color: #999;
    margin-bottom: 6px;
  }
  .import-grid {
    display: flex;
    gap: 8px;
    justify-content: space-between;
  }
  .import-block {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 12px 8px;
    border-radius: $borderRadius;
    border: 1px solid $borderColor;
    transition: background-color 0.2s;
    cursor: pointer;

    &:hover {
      background-color: #f1f1f1;
    }
    .icon {
      font-size: 24px;
      margin-bottom: 2px;
    }
    .label {
      font-size: 12px;
      text-align: center;
    }
    .sub-label {
      font-size: 10px;
      color: #999;
    }
  }
}

.group-menu-item {
  height: 30px;
  display: flex;
  margin: 0 8px;
  padding: 0 2px;
  border-radius: $borderRadius;

  &:hover {
    background-color: #f1f1f1;
  }

  .menu-item {
    padding: 0 3px;
  }
  .arrow-btn {
    display: flex;
    justify-content: center;
    align-items: center;
    cursor: pointer;
  }
}
.title {
  height: 30px;
  margin-left: 2px;
  font-size: 13px;

  .title-input {
    width: 200px;
    height: 100%;
    padding-left: 0;
    padding-right: 0;

    ::v-deep(input) {
      height: 28px;
      line-height: 28px;
    }
  }
  .title-text {
    min-width: 20px;
    max-width: 400px;
    line-height: 30px;
    padding: 0 6px;
    border-radius: $borderRadius;
    cursor: pointer;

    @include ellipsis-oneline();

    &:hover {
      background-color: #f1f1f1;
    }
  }
}
.github-link {
  display: inline-block;
  height: 30px;
}
</style>
