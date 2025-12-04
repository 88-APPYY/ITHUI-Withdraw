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
				<view class="withdraw-channels">
					<view 
						v-for="(channel, index) in channels" 
						:key="index"
						:class="['channel-item', selectedChannel === index ? 'active' : '']"
						@click="selectChannel(index)"
					>
						<image class="channel-icon" :src="channel.icon"></image>
						<view class="channel-info">
							<text class="channel-name">{{ channel.name }}</text>
							<text class="channel-desc">{{ channel.desc }}</text>
						</view>
					</view>
				</view>
			</view>

			<!-- 金额输入区域 -->
			<view class="withdraw-body">
				<view class="input-money">
					<text class="rmb">¥</text>
					<view class="t-input">{{ extract || '0' }}</view>
				</view>

				<!-- 预设金额选项 -->
				<view class="preset-amounts">
					<view 
						v-for="(amount, index) in presetAmounts" 
						:key="index"
						class="preset-item"
						@click="selectPresetAmount(amount)"
					>
						{{ amount }}元
					</view>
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

				<view :class="['tx' + (is_post ? '-active' : '')]"><button @click="handleShowModel">提现</button></view>
			</view>

			<!-- 自定义键盘 -->
			<view :class="['keyboard', keyboradShow ? '' : 'active', isIphoneX ? 'isIphone' : '']">
				<block v-for="(item, index) in 9" :key="index">
					<view class="keyboard-item" @tap="keyboradKey(index + 1)">{{ index + 1 }}</view>
				</block>
				<!-- 小数点 -->
				<view class="keyboard-item" @tap="keyboradKey('.')">.</view>
				<view class="keyboard-item" @tap="keyboradKey(0)"><text>0</text></view>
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
				// 提现渠道
				channels: [
					{
						name: '微信零钱',
						icon: '/static/money.png',
						desc: '24小时内到账，手续费0.1%',
						fee: 0.1,
						arrivalTime: '24小时'
					},
					{
						name: '支付宝',
						icon: '/static/alipay.png',
						desc: '12小时内到账，手续费0.05%',
						fee: 0.05,
						arrivalTime: '12小时'
					},
					{
						name: '银行卡',
						icon: '/static/bank.png',
						desc: '1-3个工作日到账，免手续费',
						fee: 0,
						arrivalTime: '1-3个工作日'
					}
				],
				selectedChannel: 0,

				// 预设金额
				presetAmounts: [10, 50, 100, 500, 1000],

				// 其他数据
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
				content: ""
			};
		},
		watch: {
			extract(oldVal, newVal) {}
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
				const res = await this.$api.mock('pool');
				this.lowest = res.least_money;
				this.fee = res.fee;
				this.pool = res.pool;
				// 初始化时设置默认渠道的手续费
				this.updateChannelFee();
				this.$nextTick(() => {
					this.keyboradShow = true;
				});
			},

			// 选择提现渠道
			selectChannel(index) {
				this.selectedChannel = index;
				this.updateChannelFee();
			},

			// 更新渠道手续费
			updateChannelFee() {
				this.fee = this.channels[this.selectedChannel].fee;
			},

			// 选择预设金额
			selectPresetAmount(amount) {
				this.extract = amount.toString();
				this.checkMoney();
			},
			stopKeyborad() {
				uni.hideKeyboard();
			},
			keyboradKey(key) {
				// 处理金额输入，支持小数点
				if (key === '.') {
					// 已经有小数点了，不允许再输入
					if (this.extract.includes('.')) {
						return;
					}
					// 如果还没有输入任何数字，前面补0
					this.extract = this.extract || '0';
				}

				// 限制小数位数不超过2位
				if (this.extract.includes('.')) {
					const parts = this.extract.split('.');
					if (parts[1].length >= 2 && key !== '.') {
						return;
					}
				}

				// 拼接新的金额
				this.extract = this.extract + key;

				// 移除开头的0（除了单独的0或0.开头的）
				if (this.extract.length > 1 && this.extract.startsWith('0') && !this.extract.startsWith('0.')) {
					this.extract = this.extract.substring(1);
				}

				this.checkMoney();
			},
			keyboradDel() {
				if (this.extract) {
					// 移除最后一个字符
					this.extract = this.extract.substring(0, this.extract.length - 1);
					// 如果移除后为空，设置为''
					if (this.extract === '') {
						this.extract = '';
					}
					// 如果移除后只剩一个小数点，前面补0
					if (this.extract === '.') {
						this.extract = '0.';
					}
					this.checkMoney();
				}
			},
			getAll() {
				// 全部提现时保留小数点后两位
				this.extract = this.pool.toFixed(2);
				this.checkMoney();
			},
			checkMoney() {
				// 将金额转换为数字进行比较
				const amount = parseFloat(this.extract) || 0;

				if (amount < this.lowest) {
					this.is_lowest = true;
					this.is_post = false;
				} else if (amount > this.pool) {
					this.is_out = true;
					this.is_lowest = false;
					this.is_post = false;
				} else {
					this.is_out = false;
					this.is_lowest = false;
					this.is_post = true;
				}

				// 验证金额是否合法
				if (isNaN(amount)) {
					this.is_post = false;
					this.$api.msg('输入金额不合法');
				}
			},
			handleShowModel() {
				if (this.isRefuse) return;
				this.checkMoney();
				if (!this.is_post) return;
				this.money = this.extract;
				this.service_fee = Number((this.extract * (this.fee / 100)).toString().match(/^\d+(?:\.\d{0,2})?/));
				this.real_money = Number((this.extract - this.service_fee).toString().match(/^\d+(?:\.\d{0,2})?/));
				this.content = `<p>提现金额：<em style="font-style:normal;color:#ff1e0f">${this.money} 元</p>
				          <p>实际到账：<em style="font-style:normal;color:#ff1e0f">${this.real_money} 元</em></p>
				          <p>服务费用：<em style="font-style:normal;color:#ff1e0f">${this.service_fee} 元</em></p>
				          <p>服务费率：<em style="font-style:normal;color:#ff1e0f">${this.fee}%</em></p>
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

					&-to {}

					.withdraw-channels {
						margin-left: 40rpx;
						width: 100%;

						.channel-item {
							display: flex;
							align-items: center;
							padding: 20rpx;
							margin-bottom: 20rpx;
							border: 1rpx solid #eaeef1;
							border-radius: 8rpx;
							background: #fff;
							transition: all 0.3s ease;

							&.active {
								border-color: #07c160;
								background: rgba(7, 193, 96, 0.05);
							}

							.channel-icon {
								width: 40rpx;
								height: 40rpx;
								margin-right: 20rpx;
							}

							.channel-info {
								display: flex;
								flex-direction: column;

								.channel-name {
									font-size: 28rpx;
									color: #333;
									margin-bottom: 8rpx;
								}

								.channel-desc {
									font-size: 24rpx;
									color: #999;
								}
							}
						}
					}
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

					// 预设金额样式
					.preset-amounts {
						display: flex;
						flex-wrap: wrap;
						justify-content: space-between;
						margin: 40rpx 0;

						.preset-item {
							padding: 20rpx 30rpx;
							border: 1rpx solid #eaeef1;
							border-radius: 8rpx;
							background: #f7f7f7;
							color: #666;
							font-size: 26rpx;
							margin-bottom: 20rpx;
							transition: all 0.3s ease;

							&:active {
								transform: scale(0.95);
								background: #eaeef1;
							}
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
			}
		}
	}
</style>
