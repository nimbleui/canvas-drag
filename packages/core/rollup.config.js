import { defineConfig } from 'rollup';
import typescript from '@rollup/plugin-typescript';
import terser from '@rollup/plugin-terser';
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
      typescript({
        tsconfig: './tsconfig.json',
        sourceMap: !isProduction,
      }),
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
  },
  {
    input: './index.ts',
    output: {
      file: 'dist/index.d.ts',
      format: 'es',
    },
    plugins: [
      dts({
        respectExternal: true,
      }),
    ],
  },
]);
