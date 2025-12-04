/**
* ITHUI®
* ITHUI-Withdraw适用于余额管理、提现页面，兼容小程序、APP、H5，兼容H5、小程序、APP。
* Copyright (c) 2023 ITHANG All rights reserved.
* Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
* 复制使用请保留本段注释，感谢支持开源！
*
* 作者主页
* https://ithang.cn/
*
* 开源地址:
* https://github.com/ithang-cn/ITHUI-Withdraw
* https://gitee.com/ithang-cn/ITHUI-Withdraw
*
*/

<template>
	<view class="ithui-content" :class="{ 'dark-mode': darkMode }">
		<!-- 操作结果横幅通知 -->
		<view class="notification" v-if="showNotification">
			<view class="notification-content">
				<text>{{ notificationText }}</text>
				<view class="notification-close" @click="closeNotification">×</view>
			</view>
		</view>
		
		<!-- #ifndef H5 -->
		<view class="h5title">我的余额</view>
		<!-- #endif -->
		<view class="ithui-view">
			<view class="view-info">
				<view class="userinfo">
					<view class="flex">
						<image class="userinfo-headimg" :src="userData.headimgurl" mode="aspectFill" />
						<view class="flex-one">
							<view class="flex-one-text">用户名：{{ userData.name }}({{ userData.id }})</view>
							<view class="flex-one-text">手机号：{{ userData.phone }}</view>
						</view>
						<view class="arrow arrow-one" @click="showModal = true"><span>名词解释</span></view>
					</view>
				</view>
				<u-modal :show="showModal" title="名词解释" confirmText="我已知晓" @confirm="showModal = false"
					confirmColor="#ff1e0f">
					<view class="slot-content">
						<rich-text :nodes="content"></rich-text>
						<!-- 可折叠的提现规则FAQ -->
						<view class="faq-section">
							<view class="faq-title" @click="toggleFaq">提现规则FAQ <text class="faq-arrow">{{ faqExpanded ? '▼' : '▶' }}</text></view>
							<view class="faq-content" v-if="faqExpanded">
								<view class="faq-item">
									<view class="faq-question">Q: 提现手续费如何计算？</view>
									<view class="faq-answer">A: 提现手续费为提现金额的2%，最低2元，最高50元。</view>
								</view>
								<view class="faq-item">
									<view class="faq-question">Q: 提现到账时间是多久？</view>
									<view class="faq-answer">A: 提现申请提交后，通常在1-3个工作日内到账，具体时间取决于银行处理速度。</view>
								</view>
								<view class="faq-item">
									<view class="faq-question">Q: 每日提现限额是多少？</view>
									<view class="faq-answer">A: 每日最高提现限额为5000元，单笔最高限额为2000元。</view>
								</view>
								<view class="faq-item">
									<view class="faq-question">Q: 提现失败怎么办？</view>
									<view class="faq-answer">A: 提现失败可能是由于账户信息错误、余额不足或系统维护等原因。请检查账户信息后重新尝试，或联系客服寻求帮助。</view>
								</view>
							</view>
						</view>
					</view>
				</u-modal>
				
				<!-- 深色模式切换按钮 -->
				<view class="theme-toggle" @click="toggleTheme">
					<text class="theme-icon">{{ darkMode ? '☀️' : '🌙' }}</text>
					<text class="theme-text">{{ darkMode ? '浅色模式' : '深色模式' }}</text>
				</view>
				
				<!-- 余额构成图表弹窗 -->
				<u-modal :show="showChartModal" title="余额构成" confirmText="关闭" @confirm="showChartModal = false"
					confirmColor="#ff1e0f" :content="''">
					<view class="chart-container">
						<view class="chart-item">
							<view class="chart-color withdrawable"></view>
							<view class="chart-info">
								<view class="chart-name">可提现余额</view>
								<view class="chart-value">{{ userData.withdrawable }}元</view>
							</view>
						</view>
						<view class="chart-item">
							<view class="chart-color coming"></view>
							<view class="chart-info">
								<view class="chart-name">即将到账</view>
								<view class="chart-value">{{ userData.coming }}元</view>
							</view>
						</view>
						<view class="chart-item">
							<view class="chart-color came"></view>
							<view class="chart-info">
								<view class="chart-name">累计到账</view>
								<view class="chart-value">{{ userData.came }}元</view>
							</view>
						</view>
						<view class="chart-item">
							<view class="chart-color withdrawed"></view>
							<view class="chart-info">
								<view class="chart-name">累计提现</view>
								<view class="chart-value">{{ userData.withdrawed }}元</view>
							</view>
						</view>
						<!-- 简化的饼图表示 -->
						<view class="pie-chart">
							<view class="pie-slice withdrawable" :style="{ height: withdrawablePercent + '%' }"></view>
							<view class="pie-slice coming" :style="{ height: comingPercent + '%' }"></view>
							<view class="pie-slice came" :style="{ height: camePercent + '%' }"></view>
							<view class="pie-slice withdrawed" :style="{ height: withdrawedPercent + '%' }"></view>
						</view>
					</view>
				</u-modal>
				
				<!-- 平板等大屏设备的左右分栏布局 -->
				<view class="main-content">
					<!-- 左侧余额卡片区域 -->
					<view class="balance-section">
						<view class="box" @click="showChartModal = true">
							<view class="tx">
								<view class="tx-grid">
									<view class="tx-grid-text">
										<view class="title">可提现余额</view>
										<view class="money">
											<text>{{ userData.withdrawable }}</text>
											<text class="money-b">元</text>
											<!-- 余额变化趋势箭头 -->
											<text class="trend-arrow up">↑</text>
										</view>
									</view>
								</view>
								<view class="tx-grid" @click.stop="navTo('/pages/withdraw/index')"><span
										class="tx-grid-comm-sign">立即提现</span></view>
							</view>
							<view class="palace palace-one">
								<view class="palace-grid">
									<view class="palace-grid-text">
										<view class="palace-grid-text-data">
											<text>{{ userData.coming }}</text>
											<text class="palace-grid-text-data-b">元</text>
										</view>
										<view class="palace-grid-text-name">即将到账</view>
									</view>
								</view>
								<view class="palace-grid">
									<view class="palace-grid-text">
										<view class="palace-grid-text-data">
											<text>{{ userData.came }}</text>
											<text class="palace-grid-text-data-b">元</text>
										</view>
										<view class="palace-grid-text-name">累计到账</view>
									</view>
								</view>
								<view class="palace-grid">
									<view class="palace-grid-text">
										<view class="palace-grid-text-data">
											<text>{{ userData.withdrawed }}</text>
											<text class="palace-grid-text-data-b">元</text>
										</view>
										<view class="palace-grid-text-name">累计提现</view>
									</view>
								</view>
							</view>
						</view>
					</view>
					
					<!-- 右侧记录列表区域 -->
					<view class="records-section">
						<view class="top">
							<u-subsection :list="tabs" fontSize="32" activeColor="#ff8440" :current="tabIndex"
								@change="changeTab"></u-subsection>
							<u-empty v-if="list.length === 0" style="margin-top: 40rpx;" mode="order" text="没有记录" iconSize="140"
								textSize="32">
							</u-empty>
						</view>
						<view class="list-view">
							<view class="list-item" v-for="(item, index) in list" :key="index" hover-class="hover"
								:hover-stay-time="150" bindtap="detail">
								<view class="content-box">
									<view class="des-box">
										<view class="tit">
											{{ item.name }}
										</view>
										<view v-if="tabIndex == 3" class="source"
											:style="{ color: item.status == 1 ? '#4caf50' : item.status == 2 ? '#00b7ff' : '#ff1e0f' }">
											提现{{ item.status == 1 ? '成功' : item.status == 2 ? '处理中' : '失败' }}
										</view>
										<view class="time">{{ item.create_time }}</view>
									</view>
								</view>
								<view class="money" :class="{ less: is_withdraw }">
									{{ is_withdraw ? '-' : '+' }}{{ tabIndex == 3 ? item.real_money : item.money }}
								</view>
							</view>
						</view>
						<view class="tip">仅显示近一年内的收支记录</view>
					</view>
				</view>
		</view>
	</view>
</template>

<script>
	export default {
	name: 'index',
	data() {
		return {
			is_withdraw: false,
			list: [],
			userData: {},
			showModal: false,
			showChartModal: false,
			showNotification: false,
			notificationText: '',
			faqExpanded: false,
			date: 'incomeMonth',
			content: `<p><em style="font-style:normal;color:#ff1e0f">可提现余额：</em>当前可以提现的金额</p>
		          <p><em style="font-style:normal;color:#ff1e0f">即将到账：</em>交易中的金额，交易成功后可提现</p>
		          <p><em style="font-style:normal;color:#ff1e0f">累计到账：</em>累计交易成功的金额</p>
		          <p><em style="font-style:normal;color:#ff1e0f">累计提现：</em>累计提现成功的金额</p>
		          <p><em style="font-style:normal;color:#ff1e0f">*注：所有金额币种均为人民币，单位为元，符号￥</em></p>
		         `,
			tabs: ['本月收入', '今日收入', '昨日收入', '提现记录'],
			tabIndex: 0,
			// 图表相关数据
			withdrawablePercent: 0,
			comingPercent: 0,
			camePercent: 0,
			withdrawedPercent: 0,
			// 深色模式
			darkMode: false,
			// 余额占比数据
			balancePercentages: {
				withdrawable: 0,
				coming: 0,
				came: 0,
				withdrawed: 0
			}
		}
	},
		onLoad() {
			uni.showLoading({
				title: '加载中'
			});
			this.initData();
			// 检查系统主题
			this.checkSystemTheme();
			setTimeout(() => {
				uni.hideLoading();
			}, 500);
			// 模拟显示通知
			this.showNotificationMessage('欢迎使用ITHUI余额提现系统');
		},
		methods: {
			async initData() {
				this.tabIndex = 0;
				this.userData = await this.$api.mock('userData');
				this.list = await this.$api.mock('incomeMonth');
				// 计算余额构成百分比
				this.calculateBalancePercentages();
			},
			// 计算余额构成百分比
		calculateBalancePercentages() {
			const total = parseFloat(this.userData.withdrawable) + parseFloat(this.userData.coming) + 
			             parseFloat(this.userData.came) + parseFloat(this.userData.withdrawed);
			
			if (total > 0) {
				this.withdrawablePercent = Math.min((parseFloat(this.userData.withdrawable) / total) * 100, 100);
				this.comingPercent = Math.min((parseFloat(this.userData.coming) / total) * 100, 100);
				this.camePercent = Math.min((parseFloat(this.userData.came) / total) * 100, 100);
				this.withdrawedPercent = Math.min((parseFloat(this.userData.withdrawed) / total) * 100, 100);
				
				// 更新余额占比数据
				this.balancePercentages = {
					withdrawable: Math.round(this.withdrawablePercent),
					coming: Math.round(this.comingPercent),
					came: Math.round(this.camePercent),
					withdrawed: Math.round(this.withdrawedPercent)
				};
			} else {
				// 重置为默认值
				this.withdrawablePercent = 0;
				this.comingPercent = 0;
				this.camePercent = 0;
				this.withdrawedPercent = 0;
				this.balancePercentages = {
					withdrawable: 0,
					coming: 0,
					came: 0,
					withdrawed: 0
				};
			}
		},
			// 显示通知消息
		showNotificationMessage(text) {
			if (!text || typeof text !== 'string') {
				console.error('通知消息必须是有效的字符串');
				return;
			}
			this.notificationText = text;
			this.showNotification = true;
			// 3秒后自动关闭
			setTimeout(() => {
				this.closeNotification();
			}, 3000);
		},
			// 关闭通知
			closeNotification() {
				this.showNotification = false;
				this.notificationText = '';
			},
			// 切换FAQ展开状态
			toggleFaq() {
				this.faqExpanded = !this.faqExpanded;
			},
			// 检查系统主题
			checkSystemTheme() {
				// 这里可以根据实际情况检测系统主题
				// 暂时默认使用浅色模式
				this.darkMode = false;
			},
			// 切换主题
		toggleTheme() {
			this.darkMode = !this.darkMode;
			try {
				uni.setStorageSync('darkMode', this.darkMode);
				this.showNotificationMessage(this.darkMode ? '已切换到深色模式' : '已切换到浅色模式');
			} catch (error) {
				console.error('保存主题设置失败:', error);
				this.showNotificationMessage('主题切换失败，请重试');
			}
		},
			async getFundList() {
				this.list = await this.$api.mock(this.date);
			},
			// 切换标签页
		changeTab(index) {
			// 验证索引有效性
			if (typeof index !== 'number' || index < 0 || index >= this.tabs.length) {
				console.error('无效的标签页索引:', index);
				return;
			}
			
			this.tabIndex = index;
			this.list = [];
			
			if (this.tabIndex == 0) {
				this.date = 'incomeMonth';
				this.is_withdraw = false;
			} else if (this.tabIndex == 1) {
				this.date = 'incomeToday';
				this.is_withdraw = false;
			} else if (this.tabIndex == 2) {
				this.date = 'incomeYesterday';
				this.is_withdraw = false;
			} else if (this.tabIndex == 3) {
				this.date = 'incomeList';
				this.is_withdraw = true;
			}
			
			uni.showLoading({
				title: '加载中'
			});
			this.getFundList();
			setTimeout(() => {
				uni.hideLoading();
			}, 500);
		},
			navTo(url) {
				uni.navigateTo({
					url
				});
			}
		},
		onPullDownRefresh() {
			uni.showLoading({
				title: '加载中'
			});
			this.showModal = false
			this.initData();
			setTimeout(() => {
				uni.hideLoading();
			}, 500);
			setTimeout(function() {
				uni.stopPullDownRefresh();
			}, 500);
		}
	}
</script>

<style>
	page {
		background-color: #fff;
	}
	
	/* 通知横幅样式 */
	.notification {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		background: linear-gradient(to right, #4caf50, #45a049);
		color: white;
		padding: 20rpx;
		z-index: 1000;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
	}
	
	.notification-content {
		display: flex;
		justify-content: space-between;
		align-items: center;
		max-width: 750rpx;
		margin: 0 auto;
	}
	
	.notification-text {
		flex: 1;
		font-size: 28rpx;
	}
	
	.notification-close {
		font-size: 40rpx;
		font-weight: bold;
		margin-left: 30rpx;
		cursor: pointer;
		opacity: 0.8;
	}
	
	.notification-close:active {
		opacity: 1;
	}
	
	/* 深色模式样式 */
	.ithui-content.dark-mode {
		background-color: #1a1a1a;
		color: #ffffff;
	}
	
	.ithui-content.dark-mode page {
		background-color: #1a1a1a;
	}
	
	.ithui-content.dark-mode .h5title {
		background: linear-gradient(to right, #ff8440, #ff1e0f);
	}
	
	.ithui-content.dark-mode .ithui-view .view-info {
		background-color: #1a1a1a;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .box {
		background-color: #2d2d2d;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .box .title {
		color: #ff8440;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .box .money {
		color: #ff8440;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .box .palace-grid-text-name {
		color: #ff8440;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .box .palace-grid-text-data {
		color: #ff8440;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .list-item {
		background-color: #2d2d2d;
		border-bottom-color: #4d4d4d;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .list-item .tit {
		color: #ffffff;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .list-item .time {
		color: #999999;
	}
	
	.ithui-content.dark-mode .ithui-view .view-info .tip {
		color: #999999;
	}
</style>

<style lang="scss" scoped>
	::v-deep .u-modal__content {
		justify-content: flex-start;
	}
	
	/* FAQ样式 */
	.faq-section {
		margin-top: 30rpx;
		padding-top: 30rpx;
		border-top: 1rpx solid #eee;
	}
	
	.faq-title {
		font-size: 30rpx;
		font-weight: bold;
		color: #ff6423;
		cursor: pointer;
		margin-bottom: 20rpx;
		display: flex;
		align-items: center;
	}
	
	.faq-arrow {
		margin-left: 10rpx;
		font-size: 24rpx;
		transition: transform 0.3s ease;
	}
	
	.faq-content {
		padding-left: 20rpx;
	}
	
	.faq-item {
		margin-bottom: 25rpx;
	}
	
	.faq-question {
		font-size: 28rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 10rpx;
	}
	
	.faq-answer {
		font-size: 26rpx;
		color: #666;
		line-height: 1.5;
	}
	
	/* 图表弹窗样式 */
	.chart-container {
		padding: 20rpx;
	}
	
	.chart-item {
		display: flex;
		align-items: center;
		margin-bottom: 25rpx;
	}
	
	.chart-color {
		width: 30rpx;
		height: 30rpx;
		border-radius: 50%;
		margin-right: 20rpx;
	}
	
	.chart-color.withdrawable {
		background-color: #ff6423;
	}
	
	.chart-color.coming {
		background-color: #4caf50;
	}
	
	.chart-color.came {
		background-color: #2196f3;
	}
	
	.chart-color.withdrawed {
		background-color: #ff9800;
	}
	
	.chart-info {
		flex: 1;
	}
	
	.chart-name {
		font-size: 28rpx;
		color: #333;
		margin-bottom: 5rpx;
	}
	
	.chart-value {
		font-size: 26rpx;
		color: #666;
	}
	
	/* 简化饼图样式 */
	.pie-chart {
		width: 200rpx;
		height: 200rpx;
		border-radius: 50%;
		overflow: hidden;
		margin: 40rpx auto;
		border: 4rpx solid #f0f0f0;
	}
	
	.pie-slice {
		width: 100%;
		transition: height 0.5s ease;
	}
	
	.pie-slice.withdrawable {
		background-color: #ff6423;
	}
	
	.pie-slice.coming {
		background-color: #4caf50;
	}
	
	.pie-slice.came {
		background-color: #2196f3;
	}
	
	.pie-slice.withdrawed {
		background-color: #ff9800;
	}
	
	/* 余额变化趋势箭头 */
	.trend-arrow {
		font-size: 36rpx;
		margin-left: 15rpx;
		vertical-align: middle;
	}
	
	.trend-arrow.up {
		color: #4caf50;
	}
	
	.trend-arrow.down {
		color: #f44336;
	}
	
	/* 主题切换按钮样式 */
		.theme-toggle {
			position: fixed;
			bottom: 120rpx;
			right: 30rpx;
			width: 120rpx;
			height: 120rpx;
			background: linear-gradient(to right, #ff8440, #ff1e0f);
			border-radius: 50%;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			color: white;
			font-size: 24rpx;
			box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.2);
			cursor: pointer;
			z-index: 999;
		}

		.theme-icon {
			font-size: 40rpx;
			margin-bottom: 5rpx;
		}

		.theme-text {
			font-size: 20rpx;
		}

		/* 平板等大屏设备的左右分栏布局样式 */
		@media (min-width: 768px) {
			.main-content {
				display: flex;
				gap: 20rpx;
				padding: 20rpx;
			}

			.balance-section {
				width: 40%;
			}

			.records-section {
				width: 60%;
			}

			.box {
				margin-bottom: 20rpx;
			}

			.top {
				margin-bottom: 20rpx;
			}

			.list-view {
				max-height: calc(100vh - 200rpx);
				overflow-y: auto;
			}
		}

		/* 小屏设备的单列布局样式 */
		@media (max-width: 767px) {
			.main-content {
				display: block;
			}

			.balance-section,
			.records-section {
				width: 100%;
			}

			.box {
				margin-bottom: 20rpx;
			}

			.top {
				margin-bottom: 20rpx;
			}
		}
	
	/* 深色模式下的组件样式调整 */
	.ithui-content.dark-mode ::v-deep .u-modal {
		background-color: #3d3d3d;
	}
	
	.ithui-content.dark-mode ::v-deep .u-modal__header {
		background-color: #3d3d3d;
		color: #ffffff;
	}
	
	.ithui-content.dark-mode ::v-deep .u-modal__body {
		background-color: #3d3d3d;
		color: #ffffff;
	}
	
	.ithui-content.dark-mode ::v-deep .u-modal__footer {
		background-color: #3d3d3d;
	}
	
	.ithui-content.dark-mode .faq-question {
		color: #ffffff;
	}
	
	.ithui-content.dark-mode .faq-answer {
		color: #cccccc;
	}
	
	.ithui-content.dark-mode .chart-name {
		color: #ffffff;
	}
	
	.ithui-content.dark-mode .chart-value {
		color: #cccccc;
	}

	.flex {
		display: flex;
		align-items: center;
		padding: 50rpx;
		position: relative;

		&-one {
			flex: 1;
			min-width: 0;
			font-size: 26rpx;
			color: #333;

			&-text {
				margin: 10rpx 0;
				color: #f5f5f5;
				font-weight: normal;
			}
		}
	}


	.ithui {
		&-content {
			.h5title {
				width: 100%;
				height: 120rpx;
				text-align: center;
				line-height: 200rpx;
				color: white;
				font-size: 34rpx;
				font-weight: bold;
				background: linear-gradient(to right, #ff8440, #ff1e0f);
			}

			.list-view {
				position: relative;
				width: 100%;
				overflow: hidden;
			}

			.list-item {
				width: 100%;
				padding: 30rpx 28rpx;
				box-sizing: border-box;
				background: #fff;
				display: flex;
				align-items: flex-start;
				justify-content: space-between;
				border-bottom: 1rpx solid #eaeef1;
			}

			.item-last::after {
				left: 0 !important;
			}

			.content-box {
				display: flex;
				align-items: flex-start;
				justify-content: space-between;
			}

			.des-box {
				min-height: 80rpx;
				padding-left: 28rpx;
				box-sizing: border-box;
				vertical-align: top;
				color: #333;
				font-size: 28rpx;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
			}

			.tit {
				font-size: 32rpx;
				max-width: 420rpx;
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
			}

			.source {
				margin: 12rpx 0;
			}

			.time {
				color: #888;
			}

			.money {
				font-size: 38rpx;
				font-weight: 500;
				color: #ff1e0f;
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
				padding-left: 20rpx;
			}

			.less {
				color: #4caf50 !important;
			}

			.tip {
				margin-top: 50rpx;
				display: flex;
				justify-content: center;
				align-content: center;
				font-size: 24rpx;
				color: #888;
			}

		}

		&-view {
			width: 100%;
			height: 100%;
			margin: 0 auto;
			display: flex;
			flex-direction: column;

			.view-info {
				width: 100%;
				height: 100%;
				flex: 1;
				overflow-y: auto;
				overflow-x: hidden;
				position: relative;
				padding-bottom: 116rpx;

				.userinfo {
					background: linear-gradient(to right, #ff8440, #ff1e0f);
					background-color: #ff8440;
					padding-bottom: 100rpx;


					.userinfo-headimg {
						width: 130rpx;
						height: 130rpx;
						border-radius: 100%;
						overflow: hidden;
						margin-right: 20rpx;
						border: 4rpx solid rgba(255, 255, 255, 0.3);
					}


					.arrow {
						position: relative;
						padding-right: 30rpx;

						span {
							font-size: 28rpx;
							color: white;
						}

						&:after {
							content: ' ';
							display: inline-block;
							height: 12rpx;
							width: 12rpx;
							border-width: 4rpx 4rpx 0 0;
							border-color: #848484;
							border-style: solid;
							transform: matrix(0.71, 0.71, -0.71, 0.71, 0, 0);
							position: relative;
							top: -4rpx;
							position: absolute;
							top: 50%;
							margin-top: -8rpx;
							right: 4rpx;
							border-radius: 2rpx;
						}
					}

					.arrow-one:after {
						border-color: white;
						margin-top: -6rpx;
					}
				}

				.box {
					width: 94%;
					background: white;
					border-radius: 10rpx;
					margin: -120rpx auto 20rpx;
					box-shadow: 0 6rpx 20rpx #e7e7e7;

					.tx {
						padding-top: 26rpx;
						overflow: hidden;
						display: flex;
						justify-content: space-between;
						align-content: center;

						&-grid {
							box-sizing: border-box;

							&:first-child {
								margin-left: 40rpx;
							}

							&-comm-sign {
								display: block;
								border-radius: 40rpx 0 0 40rpx;
								font-size: 26rpx;
								padding: 16rpx 44rpx;
								background: linear-gradient(to right, #fef082, #ffc551);
								background-color: #fef082;
								color: #cf4400;
							}

							&-text {
								display: block;
								color: #333;
								font-size: 26rpx;
								white-space: nowrap;
								text-overflow: ellipsis;
								overflow: hidden;

								.title {
									font-size: 32rpx;
									font-weight: normal;
									color: #ff6423;
								}

								.money {
								font-size: 60rpx;
								color: #ff6423;
								letter-spacing: 2rpx;
								margin-bottom: 10rpx;

								&-b {
									font-size: 28rpx;
								}
							}
							}
						}
					}

					.palace {
						padding-bottom: 20rpx;
						overflow: hidden;
						display: flex;
						justify-content: center;

						&-grid {
							flex: 1;
							position: relative;
							box-sizing: border-box;

							&:not(:last-child) {
								&:after {
									width: 1rpx;
									height: 80rpx;
									background: #fddece;
									content: ' ';
									display: inline-block;
									position: absolute;
									top: 0;
									right: 0;
								}
							}

							&-text {
								display: block;
								text-align: center;
								color: #333;
								font-size: 32rpx;
								white-space: nowrap;
								text-overflow: ellipsis;
								overflow: hidden;

								&-name {
									font-size: 26rpx;
									font-weight: normal;
									color: #ff8a4a;
								}

								&-data {
									font-size: 32rpx;
									color: #ff8a4a;
									letter-spacing: 2rpx;
									margin-bottom: 5rpx;

									&-b {
										font-size: 20rpx;
									}
								}
							}
						}
					}
				}
			}
		}

	}
</style>
