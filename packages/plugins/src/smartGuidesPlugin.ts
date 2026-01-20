import type { GuidesList, Plugin, RectInfo } from '@canvas-drag/core';

/** 吸附和辅助线插件 */
export function smartGuidesPlugin(options?: { threshold: number }): Plugin {
  const threshold = options?.threshold || 5;
  return {
    name: 'smartGuidesPlugin',
    before: ({ activeTool }) => activeTool === 'drag',
    move({ selectBound, mouse, dispatch, forEach }, maths) {
      if (!selectBound) return;

      const minX = selectBound.left + mouse.disX;
      const minY = selectBound.top + mouse.disY;
      const xPoints = [
        { val: minX, type: 'l' },
        { val: minX + selectBound.width / 2, type: 'c' },
        { val: minX + selectBound.width, type: 'r' },
      ];
      const yPoints = [
        { val: minY, type: 't' },
        { val: minY + selectBound.height / 2, type: 'c' },
        { val: minY + selectBound.height, type: 'b' },
      ];

      const x = { gap: Infinity, direction: '', position: 0, start: 0, end: 0 };
      const y = { gap: Infinity, direction: '', position: 0, start: 0, end: 0 };

      forEach(({ moveEl }) => {
        const rect = maths.getBoundingBox(moveEl);
        const targetXPoints = [rect.minX, rect.centerX, rect.maxX];
        const targetYPoints = [rect.minY, rect.centerY, rect.maxY];

        for (let i = 0; i < xPoints.length; i++) {
          const item = xPoints[i];
          for (let j = 0; j < targetXPoints.length; j++) {
            const val = targetXPoints[j];
            const diff = val - item.val;
            if (Math.abs(x.gap) > Math.abs(diff)) {
              Object.assign(x, {
                gap: diff,
                direction: item.type,
                position: val,
                start: Math.min(selectBound.left, rect.minX),
                end: Math.max(selectBound.width + selectBound.left, rect.maxX),
              });
            }
          }
        }

        for (let i = 0; i < yPoints.length; i++) {
          const item = yPoints[i];
          for (let j = 0; j < targetYPoints.length; j++) {
            const val = targetYPoints[j];
            const diff = val - item.val;
            if (Math.abs(y.gap) > Math.abs(diff)) {
              Object.assign(y, {
                gap: diff,
                direction: item.type,
                position: val,
                start: Math.min(selectBound.top, rect.minY),
                end: Math.max(selectBound.height + selectBound.top, rect.maxY),
              });
            }
          }
        }
      }, 'notSelected');

      const xChecked = Math.abs(x.gap) < threshold;
      const yChecked = Math.abs(y.gap) < threshold;
      if (xChecked || yChecked) {
        const data: Record<string, Partial<RectInfo>> = {};
        forEach(({ moveEl }) => {
          let left = moveEl.left;
          if (xChecked) left += x.gap;

          let top = moveEl.top;
          if (yChecked) top += y.gap;

          data[moveEl.id] = { left, top };
        }, 'selected');
        dispatch('UPDATE_ELEMENT', data);
      }

      const list: GuidesList = [];
      if (xChecked) list.push({ ...x, type: 'vertical' });
      if (yChecked) list.push({ ...y, type: 'horizontal' });
      dispatch('UPDATE_GUIDES', list);
    },
    up({ dispatch }) {
      dispatch('UPDATE_GUIDES', []);
    },
  };
}
