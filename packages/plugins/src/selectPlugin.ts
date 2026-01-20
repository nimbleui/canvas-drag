import type { Plugin, RectInfo } from '@canvas-drag/core';

let boxRect: RectInfo | null;
/** 选择插件 */
export function selectPlugin(options?: {
  /** 按键值，空格会转成space其他不变，-1代表没有按键也执行，组合：ctrl+a，多种："ctrl+a,alt" */
  keyCode?: string;
}): Plugin {
  const keyCode = options?.keyCode ? `${options.keyCode},-1` : 'shift,-1';

  return {
    name: 'selectPlugin',
    enforce: 'pre',
    keyCode,
    down({ hoveredId, selectIds, keyCode, dispatch, activeTool }) {
      // 点击画布空白区域，取消选择
      if (activeTool == 'canvas') {
        return dispatch('SELECT_ELEMENT_IDS', []);
      }
      // 如果拖拽并且没有id说明是操作选择的div
      if (!hoveredId) {
        return dispatch('SELECT_ELEMENT_IDS', selectIds);
      }
      let ids: string[];
      if (keyCode == 'shift') {
        ids = selectIds.includes(hoveredId)
          ? selectIds.filter((id) => id !== hoveredId)
          : [...selectIds, hoveredId];
      } else {
        ids = [hoveredId];
      }
      dispatch('SELECT_ELEMENT_IDS', ids);
    },
    move({ mouse, activeTool, containerRect, keyCode, zoom, dispatch }) {
      if (activeTool != 'canvas' || keyCode == 'shift') return;
      const { left, top } = containerRect;
      const { disX, disY, startX, startY } = mouse;

      const x = startX - left / zoom + (disX < 0 ? disX : 0);
      const y = startY - top / zoom + (disY < 0 ? disY : 0);

      boxRect = {
        left: x,
        top: y,
        width: Math.abs(disX),
        height: Math.abs(disY),
      };
      dispatch('SELECT_BOX', boxRect);
    },
    up({ activeTool, forEach, dispatch }, maths) {
      if (activeTool != 'canvas' || !boxRect) return;

      const ids: string[] = [];
      const { left, top, width, height } = boxRect;
      forEach(({ moveEl }) => {
        const box = maths.getBoundingBox(moveEl);
        if (
          left < box.minX &&
          top < box.minY &&
          left + width > box.maxX &&
          top + height > box.maxY
        ) {
          ids.push(moveEl.id);
        }
      });

      boxRect = null;
      dispatch('SELECT_BOX', boxRect);
      dispatch('SELECT_ELEMENT_IDS', ids);
    },
  };
}
