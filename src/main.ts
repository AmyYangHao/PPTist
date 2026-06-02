import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import ElementPlus from "element-plus";
import 'prosemirror-view/style/prosemirror.css'
import 'animate.css'
import 'element-plus/dist/index.css'
import '@/assets/styles/prosemirror.scss'
import '@/assets/styles/global.scss'
import '@/assets/styles/font.scss'

import Directive from '@/directive'
import Icon from '@/plugins/icon'

const app = createApp(App)
app.use(ElementPlus);
app.use(Icon)
app.use(Directive)
app.use(createPinia())
app.mount('#app')
