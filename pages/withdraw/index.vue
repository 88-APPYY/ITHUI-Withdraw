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
	<view class="ithui-content" :class="{ 'dark-mode': isDarkMode }">
		<!-- 操作结果横幅通知 -->
		<view class="notification" :class="{ show: showNotification, success: notificationType === 'success', error: notificationType === 'error' }">
			<text>{{ notificationMessage }}</text>
			<view class="close-btn" @click="closeNotification">×</view>
		</view>
		<view class="withdraw">
			<view class="withdraw-head">
				<view class="withdraw-head-to">到账渠道</view>
				<view class="withdraw-head-way">
					<view class="withdraw-head-way-1">
						<image class="way-icon" src="/static/money.png"></image>
						<text class="way-text">微信零钱</text>
					</view>
					<view class="withdraw-head-way-2">仅支持整数，72小时内到账</view>
				</view>
			</view>
			<view class="withdraw-body">
				<text>提现金额</text>
				<view class="input-money">
					<text class="rmb">￥</text>
					<input v-model.number="extract" type="text" @focus.prevent="stopKeyborad" class="t-input" />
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
				<view class="input-label" :class="{ 'highlight': extract < lowest && extract > 0 }">
					最低提现金额{{ lowest }}元
					<text class="question-icon" v-if="extract < lowest && extract > 0" @click="showRuleTip = true">?</text>
				</view>
				<view :class="'tx' + (is_post ? '-active' : '')"><button @click="handleShowModel">提现</button></view>
			</view>

			<view :class="['keyboard', keyboradShow ? '' : 'active', isIphoneX ? 'isIphone' : '']">
				<block v-for="(item, index) in 9" :key="index">
					<view class="keyboard-item" @tap="keyboradKey(index + 1)">{{ index + 1 }}</view>
				</block>
				<view class="keyboard-item hide"></view>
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

			<!-- 规则提示弹窗 -->
			<u-modal :show="showRuleTip" title="提现规则" confirmText="我知道了" @confirm="showRuleTip = false" confirmColor="#ff1e0f">
				<view class="rule-content">
					<view class="rule-item">
						<text class="rule-title">• 最低提现金额：</text>
						<text>{{ lowest }}元</text>
					</view>
					<view class="rule-item">
						<text class="rule-title">• 手续费：</text>
						<text>提现金额的{{ fee }}%</text>
					</view>
					<view class="rule-item">
						<text class="rule-title">• 到账时间：</text>
						<text>72小时内</text>
					</view>
					<view class="rule-item">
						<text class="rule-title">• 每日限额：</text>
						<text>3次/天</text>
					</view>
				</view>
			</u-modal>
			<!-- 提现进度条 -->
			<view class="progress-container" :class="{ show: showProgress }">
				<view class="progress-title">提现处理中...</view>
				<view class="progress-bar">
					<view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
				</view>
				<view class="progress-text">{{ progressText }}</view>
			</view>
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
			showNotification: false,
			notificationType: 'success', // success, error
			notificationMessage: '',
			showProgress: false,
			progressPercent: 0,
			progressText: '提交申请中...',
			showRuleTip: false,
			isDarkMode: false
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
				this.$nextTick(() => {
					this.keyboradShow = true;
				});
			},
			stopKeyborad() {
				uni.hideKeyboard();
			},
			// 键盘数字输入
				keyboradKey(key) {
					// 限制输入长度，防止数字过大
					if (this.extract.toString().length >= 10) return;
					this.extract = this.extract * 10 + key;
					this.checkMoney();
					// 添加输入反馈动画
					this.$nextTick(() => {
						// 可以在这里添加输入框的动画效果
					});
				},
			// 键盘删除键
				keyboradDel() {
					if (this.extract && this.extract > 0) {
						let val = parseInt(this.extract / 10);
						if (val == 0) val = '';
						this.extract = val;
						this.checkMoney();
					}
				},
			getAll() {
				this.extract = parseInt(this.pool);
				this.checkMoney();
			},
			// 检查金额合法性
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
	
	// 显示确认弹窗
	uni.showModal({
		title: '确认提现',
		content: `您确认要提现 ${this.extract} 元吗？`,
		confirmText: '确认',
		cancelText: '取消',
		confirmColor: '#ff8440',
		success: (res) => {
			if (res.confirm) {
				// 用户确认提现
				this.isRefuse = true;
				this.showProgress = true;
				this.progressPercent = 0;
				this.progressText = '提交申请中...';
				
				// 模拟提现过程
				this.simulateWithdrawProcess();
			} else {
								// 用户取消提现
								this.showNotificationMessage('warning', '您已取消提现');
							}
		}
	});
},
	// 模拟提现流程
		simulateWithdrawProcess() {
			// 模拟提现过程
			let progressSteps = [
				{ progress: 20, text: '正在验证账户...', delay: 600 },
				{ progress: 40, text: '正在处理请求...', delay: 800 },
				{ progress: 60, text: '正在生成订单...', delay: 700 },
				{ progress: 80, text: '正在转账...', delay: 900 },
				{ progress: 100, text: '提现成功！', delay: 500 }
			];
			
			let currentStep = 0;
			
			const executeStep = () => {
				if (currentStep < progressSteps.length) {
					const step = progressSteps[currentStep];
					this.progressPercent = step.progress;
					this.progressText = step.text;
					currentStep++;
					
					setTimeout(executeStep, step.delay);
				} else {
					this.isRefuse = false;
					this.extract = '';
					this.showNotificationMessage('success', '提现成功，金额将在1-3个工作日内到账');
					// 隐藏进度条
					setTimeout(() => {
						this.showProgress = false;
						uni.navigateBack();
					}, 1500);
				}
			};
			
			executeStep();
		},
	// 显示通知消息
	showNotificationMessage(message, type) {
		this.notificationType = type;
		this.notificationMessage = message;
		this.showNotification = true;
		
		// 3秒后自动关闭
		setTimeout(() => {
			this.closeNotification();
		}, 3000);
	},
	// 关闭通知
	closeNotification() {
		this.showNotification = false;
	},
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
				transition: all 0.2s ease;
				position: relative;
			}

			.keyboard-item:active {
				transform: scale(0.95);
				box-shadow: inset 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
			}

			.keyboard-item::after {
				content: '';
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				bottom: 0;
				background: linear-gradient(135deg, rgba(255, 132, 64, 0.1) 0%, rgba(255, 30, 15, 0.1) 100%);
				opacity: 0;
				transition: opacity 0.2s ease;
				pointer-events: none;
			}

			.keyboard-item:active::after {
				opacity: 1;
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

			/* 高亮提示样式 */
			.input-label.highlight {
				color: #ff1e0f;
				font-weight: bold;
			}

			.question-icon {
				display: inline-block;
				width: 32rpx;
				height: 32rpx;
				line-height: 32rpx;
				text-align: center;
				background-color: #ff1e0f;
				color: white;
				border-radius: 50%;
				font-size: 20rpx;
				margin-left: 10rpx;
				vertical-align: middle;
			}

			/* 规则提示弹窗样式 */
			.rule-content {
				padding: 20rpx 0;
			}

			.rule-item {
				padding: 15rpx 0;
				font-size: 26rpx;
				line-height: 1.5;
			}

			.rule-title {
				font-weight: bold;
				color: #333;
			}

			/* 深色模式样式 */
		.ithui-content.dark-mode {
			background-color: #1a1a1a;
		}

		.ithui-content.dark-mode .withdraw-head {
			background-color: #2a2a2a;
		}

		.ithui-content.dark-mode .withdraw-head-way-1 {
			color: #8fa4d1;
		}

		.ithui-content.dark-mode .withdraw-head-way-2 {
			color: #7a7a7a;
		}

		.ithui-content.dark-mode .withdraw-body {
			background-color: #2a2a2a;
		}

		.ithui-content.dark-mode .withdraw-body > text {
			color: #fff;
		}

		.ithui-content.dark-mode .input-money .rmb {
			color: #fff;
		}

		.ithui-content.dark-mode .t-input {
			color: #fff;
		}

		.ithui-content.dark-mode .info-money-num {
			color: #7a7a7a;
		}

		.ithui-content.dark-mode .info-money-all {
			color: #8fa4d1;
		}

		.ithui-content.dark-mode .input-label {
			color: #7a7a7a;
		}

		.ithui-content.dark-mode .input-label.highlight {
			color: #ff6b6b;
		}

		.ithui-content.dark-mode .keyboard {
			background: #2a2a2a;
		}

		.ithui-content.dark-mode .keyboard-item {
			background: #3a3a3a;
			color: #fff;
			border-color: #2a2a2a;
		}

		.ithui-content.dark-mode .keyboard-item:active {
			background: #4a4a4a;
		}

		.ithui-content.dark-mode .delte {
			background: none;
		}

		.ithui-content.dark-mode .rule-content {
			color: #fff;
		}

		.ithui-content.dark-mode .rule-title {
			color: #fff;
		}

		.ithui-content.dark-mode .question-icon {
			background-color: #ff6b6b;
		}

		.ithui-content.dark-mode .notification {
			background-color: #4a4a4a;
		}

		.ithui-content.dark-mode .notification.error {
			background-color: #ff4444;
		}

		.ithui-content.dark-mode .progress-container {
			background-color: #2a2a2a;
			box-shadow: 0 6rpx 20rpx #111;
		}

		.ithui-content.dark-mode .progress-title {
			color: #fff;
		}

		.ithui-content.dark-mode .progress-text {
			color: #ccc;
		}

		.ithui-content.dark-mode .progress-bar {
			background-color: #3a3a3a;
		}
		}
	}

	/* 通知样式 */
	.notification {
		position: fixed;
		top: -100rpx;
		left: 0;
		right: 0;
		padding: 20rpx;
		background-color: #4caf50;
		color: white;
		text-align: center;
		z-index: 1000;
		transition: top 0.3s ease;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.notification.show {
		top: 0;
	}

	.notification.error {
		background-color: #ff1e0f;
	}

	.close-btn {
		font-size: 32rpx;
		font-weight: bold;
		padding: 0 10rpx;
	}

	/* 进度条样式 */
	.progress-container {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		background-color: white;
		padding: 40rpx;
		border-radius: 10rpx;
		box-shadow: 0 6rpx 20rpx rgba(0, 0, 0, 0.1);
		z-index: 999;
		display: none;
		flex-direction: column;
		align-items: center;
		min-width: 300rpx;
	}

	.progress-container.show {
		display: flex;
	}

	.progress-title {
		font-size: 28rpx;
		color: #333;
		margin-bottom: 20rpx;
	}

	.progress-bar {
		width: 200rpx;
		height: 10rpx;
		background-color: #eaeef1;
		border-radius: 5rpx;
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		background: linear-gradient(to right, #ff8440, #ff1e0f);
		transition: width 0.3s ease;
	}

	.progress-text {
		font-size: 24rpx;
		color: #666;
		margin-top: 10rpx;
	}
</style>
			}
		}
	}
</style>
