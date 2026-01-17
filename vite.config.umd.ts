import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

export default defineConfig({
    plugins: [solid()],
    build: {
        target: 'esnext',
        minify: true,
        lib: {
            entry: 'src/index.umd.ts',
            name: 'OVCalculator',
            fileName: 'calculator',
            formats: ['umd'],
        },
    },
})
