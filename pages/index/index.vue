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
				
				<!-- 筛选功能 -->
				<view class="filter-section">
					<view class="filter-tabs">
						<view class="filter-tab" v-for="(tab, index) in filterTabs" :key="index" 
							@tap="selectFilterTab(index)" :class="{ active: activeFilterTab === index }">
							{{ tab.name }}
						</view>
					</view>
					
					<!-- 类型筛选 -->
					<view class="filter-content" v-if="activeFilterTab === 0">
						<view class="filter-type-list">
							<view class="filter-type-item" v-for="(type, index) in transactionTypes" :key="index"
								@tap="toggleTypeFilter(type.value)" :class="{ active: selectedTypes.includes(type.value) }">
								{{ type.name }}
							</view>
						</view>
					</view>
					
					<!-- 时间范围筛选 -->
					<view class="filter-content" v-else-if="activeFilterTab === 1">
						<view class="filter-time-list">
							<view class="filter-time-item" v-for="(time, index) in timeRanges" :key="index"
								@tap="selectTimeRange(time.value)" :class="{ active: selectedTimeRange === time.value }">
								{{ time.name }}
							</view>
						</view>
					</view>
				</view>
				
				<view class="top">
					<u-subsection :list="tabs" fontSize="32" activeColor="#ff8440" :current="tabIndex"
						@change="changeTab"></u-subsection>
					<u-empty v-if="filteredList.length === 0" style="margin-top: 40rpx;" mode="order" text="没有记录" iconSize="140"
						textSize="32">
					</u-empty>
				</view>
				<view class="list-view">
					<view class="list-item" v-for="(item, index) in filteredList" :key="index" hover-class="hover"
						:hover-stay-time="150" @tap="detail(item)">
						<view class="content-box">
							<view class="status-icon" :class="getStatusIconClass(item.status)">
								<text class="status-icon-text">{{ getStatusIcon(item.status) }}</text>
							</view>
							<view class="des-box">
								<view class="tit">
									{{ item.name }}
								</view>
								<view class="source" :class="getStatusColorClass(item.status)">
									{{ getStatusText(item.status) }}
								</view>
								<view class="time">{{ item.create_time }}</view>
							</view>
						</view>
						<view class="money" :class="{ less: is_withdraw }">
				{{ is_withdraw ? '-' : '+' }}{{ formatAmount(tabIndex == 3 ? item.real_money : item.money) }}
			</view>
					</view>
				</view>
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
			filteredList: [],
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
			// 筛选功能相关
			filterTabs: [
				{ name: '交易类型', value: 'type' },
				{ name: '时间范围', value: 'time' }
			],
			activeFilterTab: 0,
			transactionTypes: [
				{ name: '任务奖励', value: 'task' },
				{ name: '邀请奖励', value: 'invite' },
				{ name: '盲盒奖励', value: 'box' },
				{ name: '提现', value: 'withdraw' }
			],
			selectedTypes: [],
			timeRanges: [
				{ name: '全部', value: 'all' },
				{ name: '今天', value: 'today' },
				{ name: '本周', value: 'week' },
				{ name: '本月', value: 'month' },
				{ name: '本年', value: 'year' }
			],
			selectedTimeRange: 'all'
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
			this.filteredList = [...this.list];
		},
			async getFundList() {
			try {
				this.list = await this.$api.mock(this.date);
				// 应用当前筛选条件
				this.applyFilters();
			} catch (error) {
				console.error('获取资金列表失败:', error);
				this.list = [];
				this.filteredList = [];
			}
		},
			changeTab(index) {
			this.tabIndex = index;
			this.list = []
			// 重置筛选条件
			this.selectedTypes = [];
			this.selectedTimeRange = 'all';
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
		// 选择筛选标签
		selectFilterTab(index) {
			this.activeFilterTab = index;
		},
		// 切换类型筛选
		toggleTypeFilter(type) {
			const index = this.selectedTypes.indexOf(type);
			if (index > -1) {
				this.selectedTypes.splice(index, 1);
			} else {
				this.selectedTypes.push(type);
			}
			this.applyFilters();
		},
		// 选择时间范围
		selectTimeRange(range) {
			this.selectedTimeRange = range;
			this.applyFilters();
		},
		// 应用筛选条件
		applyFilters() {
			if (!this.list || this.list.length === 0) {
				this.filteredList = [];
				return;
			}
			
			let filtered = [...this.list];
			
			// 类型筛选
			if (this.selectedTypes.length > 0) {
				filtered = filtered.filter(item => {
					if (!item || !item.name) return false;
					const itemType = this.getItemType(item.name);
					return this.selectedTypes.includes(itemType);
				});
			}
			
			// 时间范围筛选
			if (this.selectedTimeRange !== 'all') {
				filtered = filtered.filter(item => {
					if (!item || !item.create_time) return false;
					
					// 安全的日期转换
					let itemDate;
					try {
						// 处理不同格式的日期字符串
						const dateStr = item.create_time.replace(/\./g, '-');
						itemDate = new Date(dateStr);
						if (isNaN(itemDate.getTime())) {
							return false;
						}
					} catch (e) {
						return false;
					}
					
					const now = new Date();
					
					switch (this.selectedTimeRange) {
						case 'today':
							return itemDate.toDateString() === now.toDateString();
						case 'week':
							const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
							return itemDate >= weekAgo;
						case 'month':
							return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
						case 'year':
							return itemDate.getFullYear() === now.getFullYear();
						default:
							return true;
					}
				});
			}
			
			this.filteredList = filtered;
		},
		// 获取项目类型
		getItemType(name) {
			if (!name || typeof name !== 'string') return 'other';
			if (name.includes('任务')) return 'task';
			if (name.includes('邀请')) return 'invite';
			if (name.includes('盲盒')) return 'box';
			if (name.includes('提现')) return 'withdraw';
			return 'other';
		},
		// 获取状态文本
		getStatusText(status) {
			if (this.tabIndex === 3) {
				return status == 1 ? '提现成功' : status == 2 ? '处理中' : '提现失败';
			} else {
				return status == 1 ? '已完成' : status == 2 ? '进行中' : '已失败';
			}
		},
		// 获取状态颜色类
		getStatusColorClass(status) {
			return status == 1 ? 'status-success' : status == 2 ? 'status-processing' : 'status-failed';
		},
		// 获取状态图标类
		getStatusIconClass(status) {
			return status == 1 ? 'icon-success' : status == 2 ? 'icon-processing' : 'icon-failed';
		},
		// 获取状态图标
		getStatusIcon(status) {
				return status == 1 ? '✓' : status == 2 ? '○' : '✕';
			},
			// 格式化金额显示
			formatAmount(amount) {
				if (amount === null || amount === undefined) return '0.00';
				// 确保金额为数字类型
				const num = typeof amount === 'string' ? parseFloat(amount) : amount;
				if (isNaN(num)) return '0.00';
				// 保留两位小数
				return num.toFixed(2);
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
			this.showModal = false;
			// 重置筛选条件
			this.selectedTypes = [];
			this.selectedTimeRange = 'all';
			this.activeFilterTab = 0;
			this.initData();
			setTimeout(() => {
				uni.hideLoading();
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

			// 筛选功能样式
			.filter-section {
				background-color: #fff;
				margin-bottom: 20rpx;
				border-radius: 12rpx;
				padding: 20rpx;

				.filter-tabs {
					display: flex;
					border-bottom: 1rpx solid #f0f0f0;
					margin-bottom: 20rpx;

					.filter-tab {
						flex: 1;
						text-align: center;
						padding: 20rpx 0;
						font-size: 28rpx;
						color: #666;
						cursor: pointer;
						position: relative;

						&.active {
							color: #ff8440;

							&::after {
								content: '';
								position: absolute;
								bottom: -1rpx;
								left: 50%;
								transform: translateX(-50%);
								width: 60rpx;
								height: 4rpx;
								background-color: #ff8440;
								border-radius: 2rpx;
							}
						}
					}
				}

				.filter-content {
					padding: 10rpx 0;
				}

				.filter-type-list,
				.filter-time-list {
					display: flex;
					flex-wrap: wrap;
					gap: 20rpx;

					.filter-type-item,
					.filter-time-item {
						padding: 15rpx 30rpx;
						background-color: #f7f7f7;
						border-radius: 25rpx;
						font-size: 26rpx;
						color: #333;
						cursor: pointer;
						transition: all 0.3s;

						&.active {
							background-color: #ff8440;
							color: #fff;
						}

						&:active {
							transform: scale(0.95);
						}
					}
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
				transition: background-color 0.3s;

				&.hover {
					background-color: #f7f7f7;
				}
			}

			.item-last::after {
				left: 0 !important;
			}

			.content-box {
				display: flex;
				align-items: flex-start;
				justify-content: space-between;
				flex: 1;

				.status-icon {
					width: 60rpx;
					height: 60rpx;
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
					margin-right: 20rpx;
					flex-shrink: 0;

					.status-icon-text {
						font-size: 24rpx;
						font-weight: bold;
						color: #fff;
					}

					&.icon-success {
						background-color: #4caf50;
					}

					&.icon-processing {
						background-color: #00b7ff;
					}

					&.icon-failed {
						background-color: #ff1e0f;
					}
				}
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
				font-size: 26rpx;

				&.status-success {
					color: #4caf50;
				}

				&.status-processing {
					color: #00b7ff;
				}

				&.status-failed {
					color: #ff1e0f;
				}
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
