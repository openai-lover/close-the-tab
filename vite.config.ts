import {defineConfig} from 'vite'
export default defineConfig({base:'./',build:{target:'esnext',rollupOptions:{input:['index.html','practice.html']}},optimizeDeps:{exclude:['@anomaorg/anoma-app-sdk','@anomaorg/arm-bindings']}})
