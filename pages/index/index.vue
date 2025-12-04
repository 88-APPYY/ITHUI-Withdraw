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
	<view class="ithui-content">
		<!-- #ifndef H5 -->
		<view class="h5title">我的余额</view>
		<!-- #endif -->
		<view class="ithui-view">
			<!-- 针对大屏设备的左右分栏布局 -->
			<view class="view-container">
				<!-- 左侧栏：用户信息和余额概览 -->
				<view class="left-panel">
					<view class="view-info">
				<view class="userinfo">
					<view class="flex">
						<image class="userinfo-headimg" :src="userData.headimgurl" mode="aspectFill" />
						<view class="flex-one">
							<view class="flex-one-text">用户名：{{ userData.name }}({{ userData.id }})</view>
							<view class="flex-one-text">手机号：{{ userData.phone }}</view>
						</view>
						<view class="arrow arrow-one" @click="showModal = true"><span>名词解释</span></view>
						<view class="arrow arrow-two" @click="showChartModal = true"><span>余额构成</span></view>
						<view class="arrow arrow-three" @click="toggleDarkMode"><span>{{ darkMode ? '浅色' : '深色' }}模式</span></view>
					</view>
				</view>
				<u-modal :show="showModal" title="名词解释" confirmText="我已知晓" @confirm="showModal = false"
					confirmColor="#ff1e0f" :contentHeight="600">
					<view class="slot-content">
						<rich-text :nodes="content"></rich-text>
						
						<!-- 提现规则 FAQ -->
						<view class="faq-section">
							<view class="faq-title">提现规则 FAQ</view>
							<view class="faq-list">
								<view class="faq-item" v-for="(faq, index) in faqList" :key="index">
									<view class="faq-question" @click="toggleFaq(index)">
										<text>{{ faq.question }}</text>
										<view class="faq-arrow" :class="{ open: faq.open }">▼</view>
									</view>
									<view class="faq-answer" v-if="faq.open">
										<text>{{ faq.answer }}</text>
									</view>
								</view>
							</view>
						</view>
					</view>
				</u-modal>
				<!-- 余额构成图表弹窗 -->
				<u-modal :show="showChartModal" title="余额构成" confirmText="关闭" @confirm="showChartModal = false"
					confirmColor="#ff1e0f" :contentHeight="400">
					<view class="chart-content">
						<view class="chart-item">
							<view class="chart-item-label">可提现余额</view>
							<view class="chart-item-bar">
								<view class="chart-item-bar-fill" :style="{width: withdrawablePercent + '%', backgroundColor: '#4caf50'}"></view>
							</view>
							<view class="chart-item-value">{{ userData.withdrawable }} 元</view>
						</view>
						<view class="chart-item">
							<view class="chart-item-label">即将到账</view>
							<view class="chart-item-bar">
								<view class="chart-item-bar-fill" :style="{width: comingPercent + '%', backgroundColor: '#2196f3'}"></view>
							</view>
							<view class="chart-item-value">{{ userData.coming }} 元</view>
						</view>
						<view class="chart-item">
							<view class="chart-item-label">累计到账</view>
							<view class="chart-item-bar">
								<view class="chart-item-bar-fill" :style="{width: camePercent + '%', backgroundColor: '#ff9800'}"></view>
							</view>
							<view class="chart-item-value">{{ userData.came }} 元</view>
						</view>
						<view class="chart-item">
							<view class="chart-item-label">累计提现</view>
							<view class="chart-item-bar">
								<view class="chart-item-bar-fill" :style="{width: withdrawedPercent + '%', backgroundColor: '#f44336'}"></view>
							</view>
							<view class="chart-item-value">{{ userData.withdrawed }} 元</view>
						</view>
					</view>
				</u-modal>
				<view class="box">
					<view class="tx">
						<view class="tx-grid">
							<view class="tx-grid-text">
								<view class="title">可提现余额</view>
								<view class="money">
									<text>{{ userData.withdrawable }}</text>
									<text class="money-b">元</text>
									<view class="trend-arrow" :class="{ up: trend === 'up', down: trend === 'down' }"></view>
								</view>
							</view>
						</view>
						<view class="tx-grid" @click="navTo('/pages/withdraw/index')"><span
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
				</view>
				
				<!-- 右侧栏：交易记录列表 -->
				<view class="right-panel">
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
		data() {
						return {
								is_withdraw: false,
								list: [],
								userData: {},
								showModal: false,
								showChartModal: false,
								date: 'incomeMonth',
								trend: 'up', // 余额变化趋势：'up' 上升，'down' 下降
								darkMode: false,
						content: `<p><em style="font-style:normal;color:#ff1e0f">可提现余额：</em>当前可以提现的金额</p>
						          <p><em style="font-style:normal;color:#ff1e0f">即将到账：</em>交易中的金额，交易成功后可提现</p>
						          <p><em style="font-style:normal;color:#ff1e0f">累计到账：</em>累计交易成功的金额</p>
						          <p><em style="font-style:normal;color:#ff1e0f">累计提现：</em>累计提现成功的金额</p>
						          <p><em style="font-style:normal;color:#ff1e0f">*注：所有金额币种均为人民币，单位为元，符号￥</em></p>
						         `,
						tabs: ['本月收入', '今日收入', '昨日收入', '提现记录'],
						tabIndex: 0,
						// 提现规则 FAQ 数据
						faqList: [
							{
								question: '提现支持哪些渠道？',
								answer: '目前支持微信零钱提现，后续会逐步增加其他提现渠道。',
								open: false
							},
							{
								question: '提现最低金额是多少？',
								answer: '提现最低金额为10元，每次提现金额必须为整数。',
								open: false
							},
							{
								question: '提现需要手续费吗？',
								answer: '提现手续费为提现金额的0.1%，最低手续费为0.1元。',
								open: false
							},
							{
								question: '提现多久到账？',
								answer: '一般情况下，提现金额会在72小时内到账。特殊情况下，到账时间可能会延长。',
								open: false
							},
							{
								question: '提现失败怎么办？',
								answer: '如果提现失败，系统会自动将提现金额退回到您的账户。您可以稍后再次尝试提现。',
								open: false
							}
						]
					}
				},
		computed: {
			// 计算各余额项的百分比（以累计到账为基数）
			withdrawablePercent() {
				if (!this.userData.came || this.userData.came == 0) return 0;
				return Math.min((this.userData.withdrawable / this.userData.came) * 100, 100);
			},
			comingPercent() {
				if (!this.userData.came || this.userData.came == 0) return 0;
				return Math.min((this.userData.coming / this.userData.came) * 100, 100);
			},
			camePercent() {
				return 100; // 累计到账为基数，百分比为100%
			},
			withdrawedPercent() {
				if (!this.userData.came || this.userData.came == 0) return 0;
				return Math.min((this.userData.withdrawed / this.userData.came) * 100, 100);
			}
		},
		onLoad() {
			uni.showLoading({
				title: '加载中'
			});
			this.initData();
			setTimeout(() => {
				uni.hideLoading();
			}, 500);
		},
		methods: {
			async initData() {
				this.tabIndex = 0;
				this.userData = await this.$api.mock('userData');
				this.list = await this.$api.mock('incomeMonth');
			},
			// 折叠/展开 FAQ 项
			toggleFaq(index) {
				this.faqList[index].open = !this.faqList[index].open;
			},
			// 切换深色模式
			toggleDarkMode() {
				const app = getApp()
				app.toggleDarkMode()
				this.darkMode = app.getDarkMode()
			},
			async getFundList() {
				this.list = await this.$api.mock(this.date);
			},
			changeTab(index) {
				this.tabIndex = index;
				this.list = []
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
				this.date = 'withdrawList';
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
</style>

<style lang="scss" scoped>
	::v-deep .u-modal__content {
		justify-content: flex-start;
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

		// FAQ 样式
		.faq-section {
			margin-top: 30rpx;
			padding: 0 20rpx;

			.faq-title {
				font-size: 32rpx;
				font-weight: bold;
				color: #333;
				margin-bottom: 20rpx;
			}

			.faq-list {
				.faq-item {
					margin-bottom: 15rpx;
					border-bottom: 1rpx solid #f0f0f0;
					padding-bottom: 15rpx;

					.faq-question {
						display: flex;
						justify-content: space-between;
						align-items: center;
						font-size: 28rpx;
						color: #333;
						cursor: pointer;

						.faq-arrow {
							font-size: 20rpx;
							color: #999;
							transition: transform 0.3s ease;

							&.open {
								transform: rotate(180deg);
							}
						}
					}

					.faq-answer {
						font-size: 26rpx;
						color: #666;
						margin-top: 10rpx;
						line-height: 1.5;
					}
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

			// 大屏设备的左右分栏布局
			@media (min-width: 768px) {
				.view-container {
					display: flex;
					max-width: 1200px;
					margin: 0 auto;
				}

				.left-panel {
					width: 50%;
					padding-right: 20rpx;
				}

				.right-panel {
					width: 50%;
					padding-left: 20rpx;
				}

				// 确保右侧交易记录区域有足够的高度
				.right-panel {
					min-height: 800rpx;
					background-color: #f5f5f5;
					border-radius: 10rpx;
					padding: 20rpx;
				}

				.right-panel .top {
					margin-bottom: 20rpx;
				}

				.right-panel .list-view {
					background-color: white;
					border-radius: 10rpx;
					overflow: hidden;
				}

				.right-panel .list-item {
					border-bottom: 1rpx solid #eaeef1;
				}

				.right-panel .list-item:last-child {
					border-bottom: none;
				}

				.right-panel .tip {
					margin-top: 20rpx;
					text-align: center;
				}
			}

			// 小屏设备的单栏布局
			@media (max-width: 767px) {
				.view-container {
					display: block;
				}

				.left-panel,
				.right-panel {
					width: 100%;
					padding: 0;
				}

				.right-panel {
					margin-top: 20rpx;
				}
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

					.arrow-two:after {
								border-color: white;
								margin-top: -6rpx;
							}

						.arrow-three:after {
								border-color: white;
								margin-top: -6rpx;
							}
				}

			// 余额构成图表样式
			.chart-content {
				padding: 20rpx;
			}

			.chart-item {
				margin-bottom: 30rpx;
			}

			.chart-item-label {
				font-size: 28rpx;
				color: #333;
				margin-bottom: 10rpx;
			}

			.chart-item-bar {
				width: 100%;
				height: 20rpx;
				background-color: #f0f0f0;
				border-radius: 10rpx;
				overflow: hidden;
				margin-bottom: 10rpx;
			}

			.chart-item-bar-fill {
				height: 100%;
				border-radius: 10rpx;
				transition: width 0.5s ease;
			}

			.chart-item-value {
				font-size: 26rpx;
				color: #666;
				text-align: right;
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
									display: flex;
									align-items: baseline;

									&-b {
										font-size: 28rpx;
									}
								}

								.trend-arrow {
									width: 0;
									height: 0;
									margin-left: 10rpx;
									border-left: 8rpx solid transparent;
									border-right: 8rpx solid transparent;
								}

								.trend-arrow.up {
									border-bottom: 12rpx solid #4caf50;
								}

								.trend-arrow.down {
									border-top: 12rpx solid #f44336;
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
