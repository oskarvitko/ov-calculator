import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
    plugins: [solid(), visualizer()],
    build: {
        minify: true,
        lib: {
            entry: 'src/index.tsx',
            name: 'OVCalculator',
            fileName: 'calculator',
            formats: ['es', 'umd'],
        },
    },
})
