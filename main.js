import App from './App'
import MockData from './static/MockData' //测试用数据

// #ifndef VUE3
import Vue from 'vue'
import uView from 'uview-ui'

// 配置生产环境提示
Vue.config.productionTip = false
// 配置错误处理
Vue.config.errorHandler = (error, vm, info) => {
	console.error('Vue错误:', error);
	console.error('错误信息:', info);
	// 可以在这里添加错误上报逻辑
}

// 模拟API请求
const mock = type => {
	// 验证请求类型
	if (!type || typeof type !== 'string') {
		return Promise.reject(new Error('无效的请求类型'));
	}
	
	// 模拟异步请求数据
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			try {
				const data = MockData[type];
				if (data === undefined) {
					throw new Error(`未找到类型为${type}的数据`);
				}
				resolve(data);
			} catch (error) {
				reject(error);
			}
		}, 500);
	});
}

// 注册全局API
Vue.prototype.$api = {
	mock
}

// 注册uView组件库
Vue.use(uView)

// 配置uView单位
uni.$u.config.unit = 'rpx'

// 创建Vue实例
App.mpType = 'app'
const app = new Vue({
	...App
})
app.$mount()
// #endif

// #ifdef VUE3
import {
	createSSRApp
} from 'vue'
import uView from 'uview-ui'

export function createApp() {
	const app = createSSRApp(App)
	
	// 注册uView组件库
	app.use(uView)
	
	// 配置uView单位
	uni.$u.config.unit = 'rpx'
	
	// 配置错误处理
	app.config.errorHandler = (error, instance, info) => {
		console.error('Vue 3错误:', error);
		console.error('错误信息:', info);
		// 可以在这里添加错误上报逻辑
	}
	
	return {
		app
	}
}
// #endif
