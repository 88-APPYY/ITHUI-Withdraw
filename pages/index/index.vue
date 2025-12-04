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
		<view class="ithui-view" :class="{ 'dark-mode': isDarkMode }">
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
				confirmColor="#ff1e0f" width="90%">
				<view class="slot-content">
					<rich-text :nodes="content"></rich-text>
					
					<!-- 提现规则FAQ -->
					<view class="faq-section">
						<view class="faq-title" @click="toggleFaq">
							<text>提现规则FAQ</text>
							<text class="faq-arrow" :class="{ expanded: faqExpanded }">▼</text>
						</view>
						<view class="faq-content" :class="{ expanded: faqExpanded }">
							<view class="faq-item" v-for="(item, index) in faqList" :key="index">
								<view class="faq-question">Q: {{ item.question }}</view>
								<view class="faq-answer">A: {{ item.answer }}</view>
							</view>
						</view>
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
						</view>
					</view>
				</view>
				<view class="tx-grid" @click="navTo('/pages/withdraw/index')"><span
						class="tx-grid-comm-sign">立即提现</span></view>
				<view class="tx-grid" @click="toggleDarkMode">
					<span class="tx-grid-comm-sign">{{ isDarkMode ? '🌙 深色模式' : '☀️ 浅色模式' }}</span>
				</view>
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
								<!-- 余额构成图表弹窗 -->
						<u-modal :show="showChartModal" title="余额构成" confirmText="关闭" @confirm="showChartModal = false"
							confirmColor="#ff1e0f" width="90%">
							<view class="chart-content">
								<view class="chart-item">
									<view class="chart-bar withdrawable" :style="{ width: withdrawablePercent + '%' }"></view>
									<view class="chart-label">
										<text>可提现余额</text>
										<text>{{ userData.withdrawable }}元 ({{ withdrawablePercent }}%)</text>
									</view>
								</view>
								<view class="chart-item">
									<view class="chart-bar coming" :style="{ width: comingPercent + '%' }"></view>
									<view class="chart-label">
										<text>即将到账</text>
										<text>{{ userData.coming }}元 ({{ comingPercent }}%)</text>
									</view>
								</view>
								<view class="chart-item">
									<view class="chart-bar came" :style="{ width: camePercent + '%' }"></view>
									<view class="chart-label">
										<text>累计到账</text>
										<text>{{ userData.came }}元 ({{ camePercent }}%)</text>
									</view>
								</view>
								<view class="chart-item">
									<view class="chart-bar withdrawed" :style="{ width: withdrawedPercent + '%' }"></view>
									<view class="chart-label">
										<text>累计提现</text>
										<text>{{ userData.withdrawed }}元 ({{ withdrawedPercent }}%)</text>
									</view>
								</view>
							</view>
						</u-modal>
				<view class="tip">仅显示近一年内的收支记录</view>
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
				date: 'incomeMonth',
				content: `<p><em style="font-style:normal;color:#ff1e0f">可提现余额：</em>当前可以提现的金额</p>
				          <p><em style="font-style:normal;color:#ff1e0f">即将到账：</em>交易中的金额，交易成功后可提现</p>
				          <p><em style="font-style:normal;color:#ff1e0f">累计到账：</em>累计交易成功的金额</p>
				          <p><em style="font-style:normal;color:#ff1e0f">累计提现：</em>累计提现成功的金额</p>
				          <p><em style="font-style:normal;color:#ff1e0f">*注：所有金额币种均为人民币，单位为元，符号￥</em></p>
				         `,
				tabs: ['本月收入', '今日收入', '昨日收入', '提现记录'],
			tabIndex: 0,
			faqExpanded: false,
			isDarkMode: false,
			faqList: [
				{
					question: '提现需要手续费吗？',
					answer: '是的，提现会收取一定比例的手续费，具体费率请查看提现页面的说明。'
				},
				{
					question: '提现多久能到账？',
					answer: '通常情况下，提现申请提交后会在72小时内到账，具体到账时间取决于银行处理速度。'
				},
				{
					question: '最低提现金额是多少？',
					answer: '最低提现金额为10元，具体金额可能会根据平台政策调整。'
				},
				{
					question: '一天可以提现几次？',
					answer: '每天最多可以提现3次，每次提现金额不能超过账户可提现余额。'
				},
				{
					question: '提现失败怎么办？',
					answer: '如果提现失败，资金会自动退回您的账户余额。您可以检查提现信息是否正确，或者联系客服寻求帮助。'
				}
			]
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
	},
	// 切换FAQ展开/收起
		toggleFaq() {
			this.faqExpanded = !this.faqExpanded;
		},
		// 切换深色模式
			toggleDarkMode() {
				this.isDarkMode = !this.isDarkMode;
			}
		},
		// 计算余额构成百分比
		computed: {
			totalAmount() {
				const withdrawable = parseFloat(this.userData.withdrawable) || 0;
				const coming = parseFloat(this.userData.coming) || 0;
				const came = parseFloat(this.userData.came) || 0;
				const withdrawed = parseFloat(this.userData.withdrawed) || 0;
				return withdrawable + coming + came + withdrawed;
			},
			withdrawablePercent() {
				const withdrawable = parseFloat(this.userData.withdrawable) || 0;
				return this.totalAmount > 0 ? (withdrawable / this.totalAmount * 100).toFixed(1) : 0;
			},
			comingPercent() {
				const coming = parseFloat(this.userData.coming) || 0;
				return this.totalAmount > 0 ? (coming / this.totalAmount * 100).toFixed(1) : 0;
			},
			camePercent() {
				const came = parseFloat(this.userData.came) || 0;
				return this.totalAmount > 0 ? (came / this.totalAmount * 100).toFixed(1) : 0;
			},
			withdrawedPercent() {
				const withdrawed = parseFloat(this.userData.withdrawed) || 0;
				return this.totalAmount > 0 ? (withdrawed / this.totalAmount * 100).toFixed(1) : 0;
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

	.chart-btn {
		text-align: center;
		padding: 20rpx;
		color: #576b95;
		font-size: 26rpx;
		cursor: pointer;
		border-top: 1rpx solid #eaeef1;
		margin-top: 20rpx;
	}

	.chart-content {
		padding: 20rpx 0;
	}

	.chart-item {
		display: flex;
		align-items: center;
		margin-bottom: 20rpx;
	}

	.chart-bar {
		height: 30rpx;
		border-radius: 15rpx;
		margin-right: 20rpx;
		min-width: 20rpx;
	}

	.chart-bar.withdrawable {
		background: linear-gradient(to right, #ff8440, #ff1e0f);
	}

	.chart-bar.coming {
		background: linear-gradient(to right, #4caf50, #66bb6a);
	}

	.chart-bar.came {
		background: linear-gradient(to right, #2196f3, #64b5f6);
	}

	.chart-bar.withdrawed {
			background: linear-gradient(to right, #ffeb3b, #fff176);
		}

		.chart-label {
			flex: 1;
			display: flex;
			justify-content: space-between;
			font-size: 26rpx;
			color: #333;
		}

		/* 深色模式样式 */
		.ithui-view.dark-mode {
			background-color: #1a1a1a;
		}

		.ithui-view.dark-mode .userinfo {
			background: linear-gradient(to right, #4a4a4a, #2a2a2a);
		}

		.ithui-view.dark-mode .flex-one-text {
			color: #ccc;
		}

		.ithui-view.dark-mode .box {
			background-color: #2a2a2a;
			box-shadow: 0 6rpx 20rpx #111;
		}

		.ithui-view.dark-mode .tx-grid-text .title {
			color: #ff8440;
		}

		.ithui-view.dark-mode .tx-grid-text .money {
			color: #ff8440;
		}

		.ithui-view.dark-mode .palace-grid-text-name {
			color: #ff8440;
		}

		.ithui-view.dark-mode .palace-grid-text-data {
			color: #ff8440;
		}

		.ithui-view.dark-mode .list-item {
			background-color: #2a2a2a;
			border-bottom-color: #3a3a3a;
		}

		.ithui-view.dark-mode .tit {
			color: #fff;
		}

		.ithui-view.dark-mode .time {
			color: #ccc;
		}

		.ithui-view.dark-mode .tip {
			color: #ccc;
		}

		.ithui-view.dark-mode .faq-item {
			background-color: #3a3a3a;
		}

		.ithui-view.dark-mode .faq-question {
			color: #fff;
		}

		.ithui-view.dark-mode .faq-answer {
			color: #ccc;
		}

		/* 大屏分栏布局 */
				@media (min-width: 768px) {
					.container {
						padding: 20rpx 40rpx;
						max-width: 1200px;
						margin: 0 auto;
					}

					.layout-grid {
						display: grid;
						grid-template-columns: 1fr 1fr;
						grid-template-rows: auto auto auto;
						grid-gap: 20rpx;
					}

					.layout-item:nth-child(1) {
						grid-column: 1 / 2;
						grid-row: 1 / 2;
					}

					.layout-item:nth-child(2) {
						grid-column: 2 / 3;
						grid-row: 1 / 2;
					}

					.layout-item:nth-child(3) {
						grid-column: 1 / 2;
						grid-row: 2 / 3;
					}

					.layout-item:nth-child(4) {
						grid-column: 2 / 3;
						grid-row: 2 / 3;
					}

					.layout-item:nth-child(5) {
						grid-column: 1 / 3;
						grid-row: 3 / 4;
					}

					/* 卡片样式优化 */
					.ithui-card {
						margin: 0;
						min-height: 180rpx;
					}

					/* 余额卡片样式优化 */
					.money-card {
						min-height: 200rpx;
						display: flex;
						flex-direction: column;
						justify-content: center;
					}

					/* 标题样式优化 */
					.title {
						margin: 0 0 20rpx 0;
						font-size: 32rpx;
					}

					/* 明细列表样式优化 */
					.ithui-list-item {
						margin: 0 0 10rpx 0;
						min-height: 100rpx;
					}

					/* 趋势箭头样式优化 */
					.trend-arrow {
						margin-top: 5rpx;
					}

					/* FAQ 样式优化 */
					.faq-item {
						margin: 0 0 10rpx 0;
					}

					/* 深色模式下的大屏布局 */
					.dark-mode .layout-grid {
						grid-gap: 15rpx;
					}

					/* 超大屏优化 */
					@media (min-width: 1024px) {
						.layout-grid {
							grid-template-columns: 1fr 1fr 1fr;
							grid-template-rows: auto auto;
						}

						.layout-item:nth-child(1) {
							grid-column: 1 / 2;
							grid-row: 1 / 2;
						}

						.layout-item:nth-child(2) {
							grid-column: 2 / 3;
							grid-row: 1 / 2;
						}

						.layout-item:nth-child(3) {
							grid-column: 3 / 4;
							grid-row: 1 / 2;
						}

						.layout-item:nth-child(4) {
							grid-column: 1 / 2;
							grid-row: 2 / 3;
						}

						.layout-item:nth-child(5) {
							grid-column: 2 / 4;
							grid-row: 2 / 3;
						}
					}
				}

	.trend-arrow {
		font-size: 32rpx;
		margin-left: 10rpx;
		font-weight: bold;
	}

	.trend-arrow.up {
		color: #4caf50;
	}

	.trend-arrow.down {
		color: #ff1e0f;
	}

	.trend-arrow.flat {
					color: #9e9e9e;
				}

				/* FAQ样式 */
				.faq-section {
					margin-top: 30rpx;
					border-top: 1rpx solid #eaeef1;
					padding-top: 20rpx;
				}

				.faq-title {
					display: flex;
					justify-content: space-between;
					align-items: center;
					font-size: 28rpx;
					font-weight: bold;
					color: #ff6423;
					padding: 10rpx 0;
					cursor: pointer;
				}

				.faq-arrow {
					font-size: 24rpx;
					transition: transform 0.3s ease;
				}

				.faq-arrow.expanded {
					transform: rotate(180deg);
				}

				.faq-content {
					overflow: hidden;
					max-height: 0;
					transition: max-height 0.3s ease;
				}

				.faq-content.expanded {
					max-height: 1000rpx;
				}

				.faq-item {
					margin-bottom: 10rpx;
					padding: 15rpx;
					background-color: #f7f7f7;
					border-radius: 5rpx;
				}

				.faq-question {
					font-size: 26rpx;
					font-weight: bold;
					color: #333;
					margin-bottom: 10rpx;
				}

				.faq-answer {
					font-size: 24rpx;
					color: #666;
					line-height: 1.5;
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
