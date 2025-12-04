<style lang="scss">
	@import "uview-ui/index.scss";
	
	/* 全局样式重置 */
	* {
		box-sizing: border-box;
	}
	
	/* 全局深色模式样式 */
	body.dark-mode {
		background-color: #1a1a1a;
		color: #ffffff;
	}
	
	/* 全局字体设置 */
	body {
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}
</style>

<script>
	export default {
		onLaunch: function() {
			console.log('App Launch');
			this.initializeApp();
		},
		onShow: function() {
			console.log('App Show');
		},
		onHide: function() {
			console.log('App Hide');
		},
		methods: {
			// 初始化应用
			initializeApp() {
				try {
					// 检查并应用深色模式设置
					const darkMode = uni.getStorageSync('darkMode') || false;
					if (darkMode) {
						document.body.classList.add('dark-mode');
					} else {
						document.body.classList.remove('dark-mode');
					}
					
					// 设置全局错误处理
					this.setupGlobalErrorHandling();
					
					console.log('应用初始化完成');
				} catch (error) {
					console.error('应用初始化失败:', error);
				}
			},
			
			// 设置全局错误处理
			setupGlobalErrorHandling() {
				// 监听全局错误
				window.addEventListener('error', (event) => {
					console.error('全局错误:', event.error);
					// 可以在这里添加错误上报逻辑
				});
				
				// 监听未处理的Promise拒绝
				window.addEventListener('unhandledrejection', (event) => {
					console.error('未处理的Promise拒绝:', event.reason);
					// 可以在这里添加错误上报逻辑
				});
			}
		}
	}
</script>

<style>
	/*每个页面公共css */
	/* 全局通知样式 */
	.global-notification {
		position: fixed;
		top: 20rpx;
		left: 50%;
		transform: translateX(-50%);
		background-color: rgba(0, 0, 0, 0.8);
		color: white;
		padding: 20rpx 40rpx;
		border-radius: 10rpx;
		z-index: 9999;
		font-size: 28rpx;
		transition: opacity 0.3s ease;
	}
	
	.global-notification.hidden {
		opacity: 0;
		pointer-events: none;
	}
</style>
