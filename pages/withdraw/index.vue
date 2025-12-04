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
			<view class="withdraw-head" @click="openChannelModal">
					<view class="withdraw-head-to">到账渠道</view>
					<view class="withdraw-head-way">
						<view class="withdraw-head-way-1">
							<image class="way-icon" :src="selectedChannel.icon"></image>
							<text class="way-text">{{ selectedChannel.name }}</text>
						</view>
						<view class="withdraw-head-way-2">{{ selectedChannel.desc }}</view>
					</view>
				</view>
			
			<!-- 渠道选择弹窗 -->
			<u-modal :show="showChannelModal" title="选择提现渠道" confirmText="确定" cancelText="取消" @confirm="confirmChannel" @cancel="showChannelModal = false">
				<view class="channel-list">
					<view class="channel-item" v-for="(channel, index) in channels" :key="index" @click="selectChannel(index)">
						<view class="channel-info">
							<image class="channel-icon" :src="channel.icon"></image>
							<view class="channel-details">
								<view class="channel-name">{{ channel.name }}</view>
								<view class="channel-desc">{{ channel.desc }}</view>
								<view class="channel-fee">手续费：{{ channel.fee }}%，{{ channel.arrivalTime }}</view>
							</view>
						</view>
						<view class="channel-selected" v-if="selectedChannelIndex === index">
							<text class="selected-icon">✓</text>
						</view>
					</view>
				</view>
			</u-modal>
			<view class="withdraw-body">
				<text>提现金额</text>
				<view class="input-money">
					<text class="rmb">￥</text>
					<input v-model.number="extract" type="text" @focus.prevent="stopKeyborad" @blur="hideKeyboard" class="t-input" />
				</view>
				<view class="info-money">
					<view v-if="is_out">
						<text class="info-money-num" style="color: #ff1e0f;">输入金额超过可提现余额，账户余额{{ pool }}元</text>
					</view>
					<view v-else-if="is_lowest">
						<text class="info-money-num" style="color: #ff1e0f;">最低{{ lowest }}元起提现，账户余额{{ pool }}元</text>
					</view>
					<view v-else>
						<text class="info-money-num">当前可提现余额{{ pool }}元，</text>
						<text class="info-money-all" @click="getAll">全部提现</text>
					</view>
				</view>
				<!-- 预设金额快捷选项 -->
				<view class="preset-amounts">
					<text class="preset-label">快捷金额：</text>
					<view class="preset-buttons">
						<view class="preset-btn" v-for="amount in presetAmounts" :key="amount" @click="selectPresetAmount(amount)">
							{{ amount }}元
						</view>
					</view>
				</view>
				<view :class="'tx' + (is_post ? '-active' : '')"><button @click="handleShowModel">提现</button></view>
			</view>

			<view :class="['keyboard', keyboradShow ? 'active' : '', isIphoneX ? 'isIphone' : '']">
				<block v-for="(item, index) in 9" :key="index">
					<view class="keyboard-item" @tap="keyboradKey(index + 1)">{{ index + 1 }}</view>
				</block>
				<view class="keyboard-item hide"></view>
				<view class="keyboard-item" @tap="keyboradKey(0)"><text>0</text></view>
				<view class="keyboard-item" @tap="keyboradDot()"><text>.</text></view>
				<view class="keyboard-item delte" @tap="keyboradDel()">
					<image class="img" src="/static/del.png" mode="aspectFill" :lazy-load="true"></image>
				</view>
			</view>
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
				is_out: false,
				is_lowest: false,
				is_post: false,
				lowest: 0,
				fee: 0,
				money: '',
				real_money: '',
				keyboradShow: false,
				isIphoneX: false,
				isRefuse: false,
				content: "",
				// 提现渠道相关
				showChannelModal: false,
				selectedChannelIndex: 0,
				channels: [
					{
						name: '微信零钱',
						icon: '/static/money.png',
						desc: '仅支持整数，72小时内到账',
						fee: 20,
						arrivalTime: '72小时内'
					},
					{
						name: '支付宝',
						icon: '/static/alipay.svg',
						desc: '支持小数，24小时内到账',
						fee: 15,
						arrivalTime: '24小时内'
					},
					{
						name: '银行卡',
						icon: '/static/bank.svg',
						desc: '支持小数，1-3个工作日到账',
						fee: 10,
						arrivalTime: '1-3个工作日'
					}
				],
				// 预设金额快捷选项
				presetAmounts: [10, 50, 100, 500, 1000]
			};
		},
		computed: {
			selectedChannel() {
				return this.channels[this.selectedChannelIndex];
			}
		},
		watch: {
			extract(oldVal, newVal) {}
		},
		onLoad() {
				uni.showLoading({
					title: '加载中'
				});
				this.initData();
				// 加载常用渠道
				const defaultChannel = uni.getStorageSync('defaultWithdrawChannel');
				if (defaultChannel !== '') {
					this.selectedChannelIndex = parseInt(defaultChannel);
				}
				setTimeout(() => {
					uni.hideLoading();
					// 页面加载完成后显示自定义键盘
					this.keyboradShow = true;
				}, 500);
			},
		methods: {
			async initData() {
				const res = await this.$api.mock('pool');
				this.lowest = res.least_money;
				this.fee = res.fee;
				this.pool = res.pool;
				this.$nextTick(() => {
					this.keyboradShow = true;
				});
			},
			stopKeyborad() {
				uni.hideKeyboard();
				// 显示自定义键盘
				this.keyboradShow = true;
			},
			keyboradKey(key) {
				// 支持小数点输入，限制2位小数
				const extractStr = this.extract.toString();
				const decimalIndex = extractStr.indexOf('.');
				
				if (decimalIndex !== -1) {
					// 已经有小数点，最多允许2位小数
					if (extractStr.length - decimalIndex <= 2) {
						this.extract = parseFloat(extractStr + key);
					}
				} else {
					// 没有小数点，直接添加数字
					this.extract = this.extract * 10 + key;
				}
				this.checkMoney();
			},
			keyboradDot() {
				// 只允许添加一个小数点
				if (this.extract.toString().indexOf('.') === -1) {
					this.extract = this.extract ? this.extract + '.' : '0.';
				}
			},
			keyboradDel() {
				if (this.extract !== '') {
					const extractStr = this.extract.toString();
					if (extractStr.length === 1) {
						this.extract = '';
					} else {
						this.extract = parseFloat(extractStr.slice(0, -1)) || '';
					}
					this.checkMoney();
				}
			},
			hideKeyboard() {
				// 隐藏自定义键盘
				this.keyboradShow = true;
			},
			selectPresetAmount(amount) {
				// 选择预设金额
				this.extract = amount;
				this.checkMoney();
				// 确保自定义键盘保持显示
				this.keyboradShow = true;
			},
			getAll() {
				this.extract = parseInt(this.pool);
				this.checkMoney();
				// 确保自定义键盘保持显示
				this.keyboradShow = true;
			},
			checkMoney() {
				if (!this.extract || this.extract < this.lowest) {
					this.is_lowest = true;
					this.is_post = false;
				} else if (this.extract > this.pool) {
					this.is_out = true;
					this.is_lowest = false;
					this.is_post = false;
				} else {
					this.is_out = false;
					this.is_lowest = false;
					this.is_post = true;
				}
				if (parseFloat(this.extract).toString() == 'NaN') {
					this.is_post = false;
					this.$api.msg('输入金额不合法');
				}
			},
			// 渠道选择相关方法
			openChannelModal() {
				this.showChannelModal = true;
			},
			selectChannel(index) {
				this.selectedChannelIndex = index;
			},
			confirmChannel() {
				this.showChannelModal = false;
				// 保存常用渠道到本地存储
				uni.setStorageSync('defaultWithdrawChannel', this.selectedChannelIndex);
			},
			handleShowModel() {
				if (this.isRefuse) return;
				this.checkMoney();
				if (!this.is_post) return;
				this.money = this.extract;
				this.service_fee = Number((this.extract * (this.selectedChannel.fee / 100)).toString().match(/^\d+(?:\.\d{0,2})?/));
				this.real_money = Number((this.extract - this.service_fee).toString().match(/^\d+(?:\.\d{0,2})?/));
				this.content = `<p>提现渠道：<em style="font-style:normal;color:#ff1e0f">${this.selectedChannel.name}</em></p>
				          <p>提现金额：<em style="font-style:normal;color:#ff1e0f">${this.money} 元</p>
				          <p>实际到账：<em style="font-style:normal;color:#ff1e0f">${this.real_money} 元</em></p>
				          <p>服务费用：<em style="font-style:normal;color:#ff1e0f">${this.service_fee} 元</em></p>
				          <p>服务费率：<em style="font-style:normal;color:#ff1e0f">${this.selectedChannel.fee}%</em></p>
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
			this.is_post = false;
			setTimeout(function() {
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
				align-content: center;
				padding: 40rpx 60rpx;
				font-size: 28rpx;
				cursor: pointer;
				@click="openChannelModal"

				&-to {}

				&-way {
					display: flex;
					flex-direction: column;
					align-content: center;
					margin-left: 40rpx;

					&-1 {
						color: #576b95;
						margin-bottom: 20rpx;

						.way-icon {
							width: 36rpx;
							height: 36rpx;
							margin-right: 10rpx;
							top: 4rpx;
						}
					}

					&-2 {
						color: #acacac;
						font-size: 26rpx;
					}
				}
			}

			// 渠道选择弹窗样式
			.channel-list {
				max-height: 600rpx;
				overflow-y: auto;
			}

			.channel-item {
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 20rpx 0;
				border-bottom: 1rpx solid #eee;
				
				&:last-child {
					border-bottom: none;
				}
			}

			.channel-info {
				display: flex;
				align-items: center;
			}

			.channel-icon {
				width: 60rpx;
				height: 60rpx;
				margin-right: 20rpx;
			}

			.channel-details {
				display: flex;
				flex-direction: column;
			}

			.channel-name {
				font-size: 32rpx;
				font-weight: 500;
				color: #333;
				margin-bottom: 8rpx;
			}

			.channel-desc {
				font-size: 26rpx;
				color: #666;
				margin-bottom: 8rpx;
			}

			.channel-fee {
				font-size: 24rpx;
				color: #999;
			}

			.channel-selected {
				width: 40rpx;
				height: 40rpx;
				border-radius: 50%;
				background-color: #07c160;
				display: flex;
				justify-content: center;
				align-items: center;
			}

			.selected-icon {
				color: #fff;
				font-size: 24rpx;
				font-weight: bold;
			}

				&-body {
					background-color: #fff;
					padding: 40rpx 60rpx;
					font-size: 28rpx;

					.input-money {
						display: flex;
						align-content: center;
						font-weight: 600;
						border-bottom: 1rpx solid #eaeef1;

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

					.info-money {
						margin-top: 20rpx;
						font-size: 24rpx;
						margin-bottom: 40rpx;

						&-num {
							color: #b2b2b2;
						}

						&-all {
							color: #576b95;
						}
					}

					.tx {
						button {
							color: #b2b2b2;
						}
					}

					.tx-active {
						button {
							color: #fff;
							background: #07c160;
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

				// 预设金额样式
				.preset-amounts {
					margin-top: 40rpx;
					padding: 20rpx 0;
					border-top: 1rpx solid #eaeef1;
				}

				.preset-label {
					display: block;
					font-size: 26rpx;
					color: #666;
					margin-bottom: 20rpx;
				}

				.preset-buttons {
					display: flex;
					flex-wrap: wrap;
					gap: 20rpx;
				}

				.preset-btn {
					padding: 15rpx 30rpx;
					background-color: #f7f7f7;
					border-radius: 8rpx;
					font-size: 26rpx;
					color: #333;
					cursor: pointer;
					transition: background-color 0.2s;

					&:active {
						background-color: #e0e0e0;
					}
				}
			}
		}
	}
</style>
