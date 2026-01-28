<template>
  <CanvasDrag @collision="onCollision" class="canvas" width="700px" height="700px" :plugins="plugins" v-model:elements="elements">
    <template #item="{item, id}">
      <div>title: {{ item.title }} <br /> id: {{ id }}</div>
    </template>
  </CanvasDrag>
</template>

<script setup lang="ts">
import { ref } from "vue";
import CanvasDrag, { type ElementType } from "@canvas-drag/vue";
import { dragPlugin, selectPlugin, smartGuidesPlugin } from "@canvas-drag/plugins";

const elements = ref<ElementType[]>([
  {
    id: 'uuid-1',
    width: 100,
    height: 100,
    top: 100,
    left: 100,
    title: "333"
  },
  {
    id: 'uuid-2',
    width: 100,
    height: 100,
    top: 100,
    left: 100,
    title: "666"
  },
]);

const onCollision = (ids: string[]) => {
  console.log(ids)
}

const plugins = [
  dragPlugin(true),
  selectPlugin(),
  smartGuidesPlugin()
]
</script>

<style>
.canvas {
  --d-color-primary: #0476f8;

  background: #ccc;
}
</style>