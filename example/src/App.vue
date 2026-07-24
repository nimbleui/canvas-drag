<template>
  <CanvasDrag
    class="canvas"
    width="700px"
    height="700px"
    :plugins="plugins"
    :fields="fields"
    v-model:elements="elements"
    v-model:zoom="zoom"
    @collision="onCollision"
    @change="onChange"
  >
    <template #default="{ elements }">
      <div
        v-for="item in elements"
        :key="item.id"
        :data-element-id="item.id"
        data-drag-handle="drag"
        class="canvas__drag"
        :style="{
          width: `${item.width}px`,
          height: `${item.height}px`,
          left: `${item.x}px`,
          top: `${item.y}px`,
          transform: `rotate(${item.angle || 0}deg)`,
        }"
      >
        <div>title: {{ item.title }} <br /> id: {{ item.id }}</div>
      </div>
    </template>
  </CanvasDrag>

  <pre class="debug">{{ JSON.stringify(elements, null, 2) }}</pre>
</template>

<script setup lang="ts">
import { ref } from "vue";
import CanvasDrag from "@canvas-drag/vue";
import { dragPlugin, selectPlugin, smartGuidesPlugin, scalePlugin, rotatePlugin } from "@canvas-drag/plugins";

/** 元素把位置信息平铺在顶层 x/y/width/height/angle，用于验证 fields 取值/赋值 */
interface RectElement {
  id: string;
  title: string;
  width: number;
  height: number;
  x: number;
  y: number;
  angle?: number;
  // rect: { left: number; top: number; width: number; height: number; angle?: number };
}

const elements = ref<RectElement[]>([
  {
    id: "uuid-1",
    title: "333",
    width: 100, height: 100, x: 100, y: 100
    // rect: { left: 100, top: 100, width: 100, height: 100 },
  },
  {
    id: "uuid-2",
    title: "666",
    width: 120, height: 80, x: 300, y: 200
    // rect: { left: 300, top: 200, width: 120, height: 80 },
  },
]);

/** 告诉画布：位置信息从元素的哪个顶层字段读取/写入 */
const fields = {
  left: "x",
  top: "y",
  width: "width",
  height: "height",
  angle: "angle",
};

const onCollision = (ids: string[]) => {
  console.log("collision", ids);
};

const onChange = (list: RectElement[]) => {
  console.log("change", list);
};

const plugins = [dragPlugin(true), selectPlugin(), scalePlugin(), rotatePlugin(), smartGuidesPlugin()];
const zoom = ref(1);
</script>

<style>
.canvas {
  --d-color-primary: #0476f8;

  background: #ccc;
}

.canvas__drag {
  background: #fff;
  box-sizing: border-box;
  border: 1px solid #999;
}

.debug {
  position: fixed;
  top: 0;
  right: 0;
  max-height: 100vh;
  overflow: auto;
  margin: 0;
  padding: 8px;
  font-size: 12px;
  background: #111;
  color: #0f0;
}
</style>
