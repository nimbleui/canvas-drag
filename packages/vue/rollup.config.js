import { defineConfig } from 'rollup';
import vue from '@vitejs/plugin-vue';
import terser from '@rollup/plugin-terser';
import esbuild from 'rollup-plugin-esbuild';
import postcss from 'rollup-plugin-postcss';
import dts from 'rollup-plugin-dts'; // 生成单独的.d.ts文件
const isProduction = process.env.NODE_ENV === 'production';

export default defineConfig([
  {
    input: './index.ts',
    output: [
      {
        file: 'dist/index.cjs.js',
        format: 'cjs',
        sourcemap: !isProduction,
        exports: 'named',
      },
      {
        file: 'dist/index.esm.js',
        format: 'esm',
        sourcemap: !isProduction,
      },
      {
        file: 'dist/index.umd.js',
        format: 'umd',
        name: 'canvasDrag',
      },
    ],
    plugins: [
      vue(),
      esbuild(),
      postcss(),
      isProduction &&
        terser({
          format: {
            comments: false,
          },
          compress: {
            drop_console: true,
            drop_debugger: true,
          },
        }),
    ].filter(Boolean),
    external: ['@canvas-drag/core'],
  },
  {
    input: './dist/types/index.d.ts',
    output: {
      file: 'dist/index.d.ts',
      format: 'es',
    },
    plugins: [
      dts({
        respectExternal: true,
        include: ['**/*.d.ts'],
      }),
    ],
    external: ['@canvas-drag/core', 'vue'],
  },
]);
