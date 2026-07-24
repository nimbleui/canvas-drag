<script setup lang="ts" generic="T extends CanvasElement">
import { computed, onBeforeUnmount, reactive, ref, StyleValue, watch } from 'vue';
import { canvasDrag, getByPath } from '@canvas-drag/core';
import type {
  ElementType,
  GuidesList,
  GuidesType,
  RectInfo,
} from '@canvas-drag/core';
import type { CanvasDragEmits, CanvasDragProps, CanvasElement } from './types';

defineOptions({ name: 'CanvasDrag' });
const canvasRef = ref<HTMLElement>();

const props = defineProps<CanvasDragProps>();
/** 元素列表 */
const elements = defineModel<T[]>('elements', {
  default: () => [],
  required: true,
});
/** 选择的元素ids */
const selectIds = defineModel<string[]>('selectIds');
/** 画布缩放比例 */
const zoom = defineModel<number>('zoom', {
  default: 1,
})

const emits = defineEmits<CanvasDragEmits<T>>();

/** 放大缩小的八个点 */
const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];

const { setElement, on, destroy, setZoom } = canvasDrag<T & ElementType>(() => canvasRef.value, {
  zoom: zoom.value,
  plugins: props.plugins,
  disabled: props.disabled,
  fields: props.fields,
});
setElement(elements.value as (T & ElementType)[]);
watch(zoom, setZoom)

const data = reactive({
  selectBox: null as RectInfo | null,
  selectBounds: null as RectInfo | null,
  guides: [] as GuidesList,
  zoom: { zoom: zoom.value, x: 0, y: 0 } as { zoom: number; x: number; y: number },
});
on('select', (val) => {
  selectIds.value = val;
});
on('change', (list) => {
  elements.value = list;
});
on('selectBox', (res) => {
  data.selectBox = res;
});
on('selectBounds', (res) => {
  data.selectBounds = res;
});
on('guides', (res) => {
  data.guides = res;
});
on('rotate', (elements, ids) => {
  emits('rotate', { elements, ids });
});
on('scale', (elements, ids) => {
  emits('scale', { elements, ids });
});
on('drag', (elements, ids) => {
  emits('drag', { elements, ids });
});
on("dragEnd", (ids) => {
  emits('dragEnd', ids);
})
on('zoom', (res) => {
  data.zoom = res;
  if (res.zoom != null) {
    zoom.value = res.zoom
  }
});
on('custom', (type, data) => {
  emits('custom', { type, data });
});
on("collision", (ids) => {
  emits('collision', ids)
})

const getSnapLineStyle = (line: GuidesType): StyleValue => {
  return {
    position: 'absolute',
    left: (line.type === 'vertical' ? line.position : 0) + 'px',
    top: (line.type === 'horizontal' ? line.position : 0) + 'px',
    width: line.type === 'vertical' ? '1px' : '100%',
    height: line.type === 'horizontal' ? '1px' : '100%',
    backgroundColor: '#ff00ff',
    zIndex: '9999',
    pointerEvents: 'none',
  };
};

const canvasStyle = computed<StyleValue>(() => {
  const { width, height } = props
  return {
    transformOrigin: '0 0',
    width: typeof width == 'number' ? `${width}px` : width,
    height: typeof height == 'number' ? `${height}px` : height,
    transform: `translate(${data.zoom.x}px, ${data.zoom.y}px) scale(${data.zoom.zoom})`,
  }
})

/** 根据 fields 映射从元素上读取位置信息，未配置则取同名顶层属性 */
const getItemRect = (item: T) => {
  const fields = props.fields;
  const read = (key: 'top' | 'left' | 'width' | 'height' | 'angle') => {
    const path = fields?.[key];
    return path ? getByPath(item, path) : (item as any)[key];
  };
  return {
    top: read('top'),
    left: read('left'),
    width: read('width'),
    height: read('height'),
    angle: read('angle'),
  };
};

// 销毁
onBeforeUnmount(destroy);
</script>

<template>
  <div
    ref="canvasRef"
    :style="canvasStyle"
    data-drag-handle="canvas"
    class="canvas"
  >
    <slot :elements="elements">
      <div
        v-for="item in elements"
        :key="item.id"
        :data-element-id="item.id"
        data-drag-handle="drag"
        class="canvas__drag"
        :style="{
          ...item.style,
          width: `${getItemRect(item).width}px`,
          height: `${getItemRect(item).height}px`,
          left: `${getItemRect(item).left}px`,
          top: `${getItemRect(item).top}px`,
          transform: `rotate(${getItemRect(item).angle || 0}deg)`,
        }"
      >
        <slot :id="item.id" name="item" :item="item"></slot>
      </div>
    </slot>

    <div
      v-if="data.selectBounds"
      class="handle"
      data-drag-handle="drag"
      :style="{
        top: `${data.selectBounds.top}px`,
        left: `${data.selectBounds.left}px`,
        width: `${data.selectBounds.width}px`,
        height: `${data.selectBounds.height}px`,
        transform: `rotate(${data.selectBounds.angle || 0}deg)`,
      }"
    >
      <div class="handle-block"></div>
      <div
        v-for="pos in handles"
        :key="pos"
        data-drag-handle="scale"
        :data-drag-type="pos"
        :class="['handle-pos', pos]"
      >
        <slot name="pos">
          <div class="handle__rect"></div>
        </slot>
      </div>

      <div class="handle-rotate" data-drag-handle="rotate">
        <slot name="rotate">
          <div class="handle-rotate-line"></div>
        </slot>
      </div>
    </div>

    <div
      v-if="data.selectBox"
      class="select-group"
      :style="{
        top: `${data.selectBox.top}px`,
        left: `${data.selectBox.left}px`,
        width: `${data.selectBox.width}px`,
        height: `${data.selectBox.height}px`,
      }"
    >
      <slot name="select" :data="data.selectBox">
        <div class="select-group__rect"></div>
      </slot>
    </div>

    <div
      v-for="item in data.guides"
      :key="item.type"
      :style="getSnapLineStyle(item)"
    ></div>
  </div>
</template>

<style lang="scss">
.canvas {
  --d-color-primary: #007bff;

  position: relative;
  cursor: var(--d-canvas-cursor, default);

  &__drag {
    position: absolute;
    cursor: var(--d-canvas-cursor, move);
  }
}
.handle {
  position: absolute;
  z-index: 999999999;
  cursor: var(--d-canvas-cursor, move);
  
  &-block {
    border: 1px solid var(--d-color-primary);
    box-sizing: border-box;
    width: 100%;
    height: 100%;
  }

  &__rect {
    width: 9px;
    height: 9px;
    background-color: color-mix(in srgb, var(--d-color-primary) 30%, transparent);
    border: 1px solid var(--d-color-primary);
    z-index: 10;
    border-radius: 50%;
    box-sizing: border-box;
  }

  &-pos {
    position: absolute;

    &.nw {
      transform: translate(-50%, -50%);
      cursor: nw-resize;
    }

    &.n {
      top: 0;
      left: 50%;
      transform: translate(-50%, -50%);
      cursor: n-resize;
    }

    &.ne {
      top: 0;
      right: 0;
      transform: translate(50%, -50%);
      cursor: ne-resize;
    }

    &.e {
      top: 50%;
      right: 0px;
      transform: translate(50%, -50%);
      cursor: e-resize;
    }

    &.se {
      bottom: 0px;
      right: 0px;
      transform: translate(50%, 50%);
      cursor: se-resize;
    }

    &.s {
      bottom: 0px;
      left: 50%;
      transform: translate(-50%, 50%);
      cursor: s-resize;
    }

    &.sw {
      bottom: 0px;
      left: 0px;
      transform: translate(-50%, 50%);
      cursor: sw-resize;
    }

    &.w {
      top: 50%;
      left: 0px;
      transform: translate(-50%, -50%);
      cursor: w-resize;
    }
  }
}
.select-group {
  position: absolute;
  z-index: 9999999;
  &__rect {
    box-sizing: border-box;
    background-color: rgba(0, 123, 255, 0.2);
    border: 1px solid var(--d-color-primary);
    pointer-events: none;
    width: 100%;
    height: 100%;
  }
}
.handle-rotate {
  position: absolute;
  top: -25px;
  left: 50%;
  margin-left: -4px;
  width: 8px;
  height: 8px;
  background-color: #fff;
  border: 1px solid var(--d-color-primary);
  border-radius: 50%;
  cursor: grab;
  z-index: 10;

  &-line {
    position: absolute;
    top: 8px;
    left: 3px;
    width: 1px;
    height: 17px;
    background-color: var(--d-color-primary);
    pointer-events: none;
  }
}
</style>
