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
		<view class="withdraw">
			<!-- 提现渠道选择 -->
			<view class="withdraw-head">
				<view class="withdraw-head-to">到账渠道</view>
				<view class="withdraw-head-way" @click="showChannelModal = true">
					<view class="withdraw-head-way-1">
						<image class="way-icon" :src="selectedChannel.icon"></image>
						<text class="way-text">{{ selectedChannel.name }}</text>
					</view>
					<view class="withdraw-head-way-2">{{ selectedChannel.arrivalTime }}，手续费{{ selectedChannel.feeRate }}%</view>
				</view>
			</view>
			
			<!-- 金额输入 -->
			<view class="withdraw-body">
				<text>提现金额</text>
				<view class="input-money">
					<text class="rmb">￥</text>
					<input v-model="extract" type="text" @focus.prevent="stopKeyborad" class="t-input" />
				</view>
				
				<!-- 预设金额选项 -->
				<view class="preset-amounts">
					<view class="preset-title">常用金额</view>
					<view class="preset-list">
						<view class="preset-item" v-for="amount in presetAmounts" :key="amount" @tap="selectPresetAmount(amount)">
							{{ amount }}元
						</view>
					</view>
				</view>
				
				<view class="info-money">
					<view v-if="is_out">
						<text class="info-money-num" style="color: #ff1e0f;">输入金额超过可提现余额，账户余额{{ pool }}元</text>
					</view>
					<view v-else-if="is_lowest">
						<text class="info-money-num" style="color: #ff1e0f;">最低{{ selectedChannel.minAmount }}元起提现，账户余额{{ pool }}元</text>
					</view>
					<view v-else-if="is_max">
						<text class="info-money-num" style="color: #ff1e0f;">单次提现金额不能超过{{ selectedChannel.maxAmount }}元</text>
					</view>
					<view v-else>
						<text class="info-money-num">当前可提现余额{{ pool }}元，</text>
						<text class="info-money-all" @click="getAll">全部提现</text>
						<text class="info-money-fee" v-if="service_fee > 0">手续费{{ service_fee }}元</text>
					</view>
				</view>
				<view :class="['tx' + (is_post ? '-active' : '')]"><button @click="handleShowModel">提现</button></view>
			</view>

			<!-- 自定义键盘 -->
			<view :class="['keyboard', keyboradShow ? '' : 'active', isIphoneX ? 'isIphone' : '']">
				<block v-for="(item, index) in 9" :key="index">
					<view class="keyboard-item" @tap="keyboradKey(index + 1)">{{ index + 1 }}</view>
				</block>
				<view class="keyboard-item" @tap="keyboradDot()">.</view>
				<view class="keyboard-item" @tap="keyboradKey(0)"><text>0</text></view>
				<view class="keyboard-item delte" @tap="keyboradDel()">
					<image class="img" src="/static/del.png" mode="aspectFill" :lazy-load="true"></image>
				</view>
			</view>
			
			<!-- 渠道选择弹窗 -->
			<u-modal :show="showChannelModal" title="选择提现渠道" showCancelButton cancelText="取消" confirmText="确定" @confirm="confirmChannel" @cancel="showChannelModal = false">
				<view class="channel-list">
					<view class="channel-item" v-for="channel in channels" :key="channel.id" @tap="selectChannel(channel)" :class="{ active: selectedChannel.id === channel.id }">
						<view class="channel-info">
							<image class="channel-icon" :src="channel.icon"></image>
							<view class="channel-details">
								<view class="channel-name">{{ channel.name }}</view>
								<view class="channel-desc">{{ channel.arrivalTime }}</view>
							</view>
						</view>
						<view class="channel-fee">手续费{{ channel.feeRate }}%</view>
						<view class="channel-common" v-if="channel.isCommon">常用</view>
					</view>
				</view>
			</u-modal>
			
			<!-- 提现确认弹窗 -->
			<u-modal :show="showModal" title="提现确认" showCancelButton cancelText="我再想想" confirmColor="#ff1e0f"
				confirmText="确认提现" @confirm="getMoney" @cancel="showModal = false">
				<view class="slot-content">
					<rich-text :nodes="content"></rich-text>
				</view>
			</u-modal>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
		return {
			pool: 0,
			extract: '',
			service_fee: 0.0,
			showModal: false,
			showChannelModal: false,
			is_out: false,
			is_lowest: false,
			is_max: false,
			is_post: false,
			lowest: 0,
			fee: 0,
			money: '',
			real_money: '',
			keyboradShow: false,
			isIphoneX: false,
			isRefuse: false,
			content: "",
			channels: [],
			selectedChannel: {},
			presetAmounts: [10, 50, 100, 500, 1000]
		};
		},
		watch: {
			extract(newVal) {
				// 实时验证输入格式
				const regex = /^\d*(\.\d{0,2})?$/;
				if (!regex.test(newVal)) {
					this.extract = oldVal;
				}
				this.checkMoney();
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
			try {
				const res = await this.$api.mock('pool');
				this.lowest = res.least_money;
				this.fee = res.fee;
				this.pool = res.pool;
				this.channels = res.channels || [];
				// 默认选择第一个渠道
				if (this.channels.length > 0) {
					this.selectedChannel = this.channels[0];
				}
				this.$nextTick(() => {
					this.keyboradShow = true;
				});
			} catch (error) {
				console.error('初始化数据失败:', error);
				// 设置默认值防止页面崩溃
				this.pool = 0;
				this.channels = [];
				this.selectedChannel = { name: '微信零钱', icon: '/static/money.png', feeRate: 0.1, arrivalTime: '72小时内到账', minAmount: 10, maxAmount: 50000 };
			}
		},
			stopKeyborad() {
				uni.hideKeyboard();
			},
			keyboradKey(key) {
			// 限制小数位数为2位
			const currentValue = this.extract.toString();
			const decimalIndex = currentValue.indexOf('.');
			if (decimalIndex !== -1 && currentValue.length - decimalIndex > 2) {
				return;
			}
			this.extract = currentValue === '' ? key.toString() : currentValue + key.toString();
			this.checkMoney();
		},
		keyboradDot() {
			// 只能添加一个小数点
			if (this.extract.toString().indexOf('.') === -1) {
				this.extract = this.extract.toString() + '.';
			}
		},
			keyboradDel() {
				if (this.extract) {
					// 正确处理小数点删除
					this.extract = this.extract.toString().slice(0, -1);
					this.checkMoney();
				}
			},
			getAll() {
			this.extract = parseFloat(this.pool).toFixed(2);
			this.checkMoney();
		},
		// 选择预设金额
		selectPresetAmount(amount) {
			this.extract = amount.toString();
			this.checkMoney();
		},
		// 选择提现渠道
		selectChannel(channel) {
			this.selectedChannel = channel;
		},
		// 确认选择渠道
		confirmChannel() {
			this.showChannelModal = false;
			// 重新检查金额是否符合新渠道的要求
			this.checkMoney();
		},
			checkMoney() {
			const amount = parseFloat(this.extract);
			this.is_out = false;
			this.is_lowest = false;
			this.is_max = false;
			this.is_post = false;
			this.service_fee = 0;
			
			if (isNaN(amount) || amount <= 0) {
				return;
			}
			
			// 检查是否超过可提现余额
			if (amount > parseFloat(this.pool)) {
				this.is_out = true;
				return;
			}
			
			// 检查是否低于渠道最低金额
			if (amount < this.selectedChannel.minAmount) {
				this.is_lowest = true;
				return;
			}
			
			// 检查是否超过渠道最高金额
			if (amount > this.selectedChannel.maxAmount) {
				this.is_max = true;
				return;
			}
			
			// 计算手续费
			this.service_fee = Number((amount * (this.selectedChannel.feeRate / 100)).toFixed(2));
			this.is_post = true;
		},
			handleShowModel() {
			if (this.isRefuse) return;
			this.checkMoney();
			if (!this.is_post) return;
			this.money = this.extract;
			this.real_money = Number((parseFloat(this.extract) - this.service_fee).toFixed(2));
			this.content = `<p>提现渠道：<em style="font-style:normal;color:#ff1e0f">${this.selectedChannel.name}</em></p>
			          <p>提现金额：<em style="font-style:normal;color:#ff1e0f">${this.money} 元</em></p>
			          <p>实际到账：<em style="font-style:normal;color:#ff1e0f">${this.real_money} 元</em></p>
		          <p>服务费用：<em style="font-style:normal;color:#ff1e0f">${this.service_fee} 元</em></p>
		          <p>服务费率：<em style="font-style:normal;color:#ff1e0f">${this.selectedChannel.feeRate}%</em></p>
		          <p>到账时间：<em style="font-style:normal;color:#ff1e0f">${this.selectedChannel.arrivalTime}</em></p>
		         `
			this.showModal = true;
		},
			getMoney() {
				this.showModal = false;
				if (this.isRefuse) return;
				this.isRefuse = true;
				setTimeout(() => {
					uni.showToast({
						title: "提现申请已提交，等待审核",
						mask: false,
						icon: 'none'
					});
				}, 500);
				setTimeout(() => {
					uni.navigateBack();
				}, 1000);
			}
		},
		onPullDownRefresh() {
			this.extract = '';
			this.initData();
			this.is_out = false;
			this.is_lowest = false;
			this.is_max = false;
			this.is_post = false;
			this.service_fee = 0;
			setTimeout(() => {
				uni.stopPullDownRefresh();
			}, 500);
		}
	};
</script>

<style>
	page {
		background-color: #ededed;
	}
</style>

<style lang="scss" scoped>
	::v-deep .u-modal__content {
		justify-content: flex-start;
	}

	.ithui {
		&-content {
			.withdraw {
				padding: 40rpx;

				&-head {
					background-color: #f7f7f7;
					display: flex;
					align-items: center;
					padding: 40rpx 60rpx;
					font-size: 28rpx;
					margin-bottom: 20rpx;
					border-radius: 12rpx;
					cursor: pointer;

					&-to {
						font-weight: 600;
						color: #333;
					}

					&-way {
						display: flex;
						flex-direction: column;
						align-items: flex-start;
						margin-left: 40rpx;
						flex: 1;

						&-1 {
							color: #576b95;
							margin-bottom: 10rpx;
							display: flex;
							align-items: center;

							.way-icon {
								width: 40rpx;
								height: 40rpx;
								margin-right: 12rpx;
							}
						}

						&-2 {
							color: #acacac;
							font-size: 24rpx;
						}
					}
				}

				&-body {
					background-color: #fff;
					padding: 40rpx 60rpx;
					font-size: 28rpx;
					border-radius: 12rpx;

					.input-money {
						display: flex;
						align-items: center;
						font-weight: 600;
						border-bottom: 1rpx solid #eaeef1;
						padding-bottom: 20rpx;

						.rmb {
							font-size: 2em;
							top: 20rpx;
							position: relative;
						}

						.t-input {
							height: 1.9em;
							font-size: 2.5em;
							border: none;
							position: relative;
							left: 3.5%;
							outline: none;
						}
					}

					// 预设金额样式
					.preset-amounts {
						margin-top: 30rpx;
						margin-bottom: 30rpx;

						.preset-title {
							font-size: 26rpx;
							color: #666;
							margin-bottom: 20rpx;
						}

						.preset-list {
							display: flex;
							flex-wrap: wrap;
							gap: 20rpx;

							.preset-item {
								padding: 15rpx 30rpx;
								background-color: #f7f7f7;
								border-radius: 25rpx;
								font-size: 26rpx;
								color: #333;
								cursor: pointer;
								transition: background-color 0.3s;

								&:active {
									background-color: #e0e0e0;
								}
							}
						}
					}

					.info-money {
						margin-top: 20rpx;
						font-size: 24rpx;
						margin-bottom: 40rpx;
						display: flex;
						align-items: center;
						flex-wrap: wrap;

						&-num {
							color: #b2b2b2;
						}

						&-all {
							color: #576b95;
							margin-left: 10rpx;
							cursor: pointer;
						}

						&-fee {
							color: #ff1e0f;
							margin-left: 10rpx;
						}
					}

					.tx {
						button {
							color: #b2b2b2;
							border-radius: 8rpx;
						}
					}

					.tx-active {
						button {
							color: #fff;
							background: linear-gradient(135deg, #07c160, #06ad56);
							border-radius: 8rpx;
						}
					}
				}

				// 渠道选择弹窗样式
				.channel-list {
					padding: 20rpx 0;

					.channel-item {
						display: flex;
						align-items: center;
						justify-content: space-between;
						padding: 30rpx 20rpx;
						border-bottom: 1rpx solid #f0f0f0;
						cursor: pointer;
						transition: background-color 0.3s;

						&:last-child {
							border-bottom: none;
						}

						&.active {
							background-color: #f7f7f7;
						}

						.channel-info {
							display: flex;
							align-items: center;
							flex: 1;

							.channel-icon {
								width: 60rpx;
								height: 60rpx;
								margin-right: 20rpx;
							}

							.channel-details {
								flex: 1;

								.channel-name {
									font-size: 30rpx;
									color: #333;
									font-weight: 600;
									margin-bottom: 8rpx;
								}

								.channel-desc {
									font-size: 24rpx;
									color: #999;
								}
							}
						}

						.channel-fee {
							font-size: 26rpx;
							color: #ff1e0f;
							margin-right: 20rpx;
						}

						.channel-common {
							padding: 6rpx 12rpx;
							background-color: #ff8440;
							color: #fff;
							font-size: 22rpx;
							border-radius: 12rpx;
						}
					}
				}

				.keyboard {
					position: fixed;
					bottom: 0;
					left: 0;
					width: 100%;
					background: #ebebeb;
					display: flex;
					justify-content: center;
					z-index: 2;
					flex-wrap: wrap;
					transition: all 0.2s ease-in 0.2s;
				}

				.active {
					bottom: -400rpx;
				}

				.keyboard-item {
					box-sizing: border-box;
					width: 250rpx;
					display: flex;
					flex-direction: column;
					justify-content: center;
					align-items: center;
					background: #fff;
					font-size: 40rpx;
					color: #333;
					height: 99rpx;
					border: 1rpx solid #ebebeb;
					border-top: none;
					border-left: none;
				}

				.hide {
					opacity: 0;
				}

				.delte {
					background: none;
					box-shadow: none;
				}

				.delte image {
					width: 60rpx;
					height: 60rpx;
				}

				.isIphone {
					padding-bottom: 68rpx !important;
				}

				.fee {
					em {
						font-size: 0.5rem;
						font-style: normal;
					}
				}
			}
		}
	}
</style>
