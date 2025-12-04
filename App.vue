<template>
	<view class="app-container" :class="{ dark: darkMode }">
		<!-- 全局横幅通知 -->
		<view class="banner-notification" v-if="showBanner" :class="{ success: bannerType === 'success', error: bannerType === 'error', warning: bannerType === 'warning', show: showBanner }">
			<view class="banner-content">
				<view class="banner-icon" :class="bannerType"></view>
				<view class="banner-text">{{ bannerText }}</view>
				<view class="banner-close" @click="closeBanner">×</view>
			</view>
		</view>
		
		<!-- 页面内容 -->
		<router-view />
	</view>
</template>

<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		data() {
					return {
						showBanner: false,
						bannerType: 'success', // success, error, warning
						bannerText: '',
						// 深色模式状态
						darkMode: false
					}
				},
		methods: {
					// 显示横幅通知
					showBannerNotification(type, text, duration = 3000) {
						this.bannerType = type
						this.bannerText = text
						this.showBanner = true
						
						// 自动关闭
						if (duration > 0) {
							setTimeout(() => {
								this.closeBanner()
							}, duration)
						}
					},
					
					// 关闭横幅通知
					closeBanner() {
						this.showBanner = false
					},
					
					// 切换深色模式
					toggleDarkMode() {
						this.darkMode = !this.darkMode
						// 这里可以添加持久化存储深色模式状态的逻辑
						// 例如使用uni.setStorageSync('darkMode', this.darkMode)
					},
					
					// 获取深色模式状态
					getDarkMode() {
						return this.darkMode
					}
				}
	}
</script>

<style lang="scss">
	@import "uview-ui/index.scss";
	
	.app-container {
		position: relative;
		min-height: 100vh;
		transition: background-color 0.3s ease, color 0.3s ease;
	}

	// 深色模式样式
	.app-container.dark {
		background-color: #1a1a1a;
		color: #ffffff;
	}
	
	/* 横幅通知样式 */
	.banner-notification {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		z-index: 9999;
		transform: translateY(-100%);
		transition: transform 0.3s ease;
	}
	
	.banner-notification.show {
		transform: translateY(0);
	}
	
	.banner-content {
		display: flex;
		align-items: center;
		padding: 12px 20px;
		color: white;
		font-size: 14px;
	}
	
	.banner-icon {
		width: 20px;
		height: 20px;
		margin-right: 10px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	.banner-icon.success {
		background-color: rgba(255, 255, 255, 0.3);
		content: '✓';
	}
	
	.banner-icon.error {
		background-color: rgba(255, 255, 255, 0.3);
		content: '✗';
	}
	
	.banner-icon.warning {
		background-color: rgba(255, 255, 255, 0.3);
		content: '⚠';
	}
	
	.banner-text {
		flex: 1;
	}
	
	.banner-close {
		width: 20px;
		height: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		font-size: 16px;
		margin-left: 10px;
	}
	
	/* 不同类型的横幅通知颜色 */
	.banner-notification.success {
		background-color: #4caf50;
	}
	
	.banner-notification.error {
		background-color: #f44336;
	}
	
	.banner-notification.warning {
		background-color: #ff9800;
	}
</style>

<style>
	/*每个页面公共css */
</style>
