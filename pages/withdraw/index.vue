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
			
			<!-- 提现进度条 -->
			<view class="progress-container" v-if="showProgress">
				<view class="progress-title">提现处理中</view>
				<view class="progress-bar">
					<view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
				</view>
				<view class="progress-text">{{ progressText }}</view>
			</view>
			
			<view class="withdraw-body">
				<text>提现金额</text>
				<view class="input-money">
					<text class="rmb">￥</text>
					<input v-model.number="extract" type="text" @focus.prevent="stopKeyborad" class="t-input" />
				</view>
				<view class="info-money">
					<view v-if="is_out" class="info-money-error">
						<text class="info-money-num">输入金额超过可提现余额，账户余额{{ pool }}元</text>
						<view class="info-icon" @click="showRuleModal('amountLimit')">
							<text class="question-mark">？</text>
						</view>
					</view>
					<view v-else-if="is_lowest" class="info-money-error">
						<text class="info-money-num">最低{{ lowest }}元起提现，账户余额{{ pool }}元</text>
						<view class="info-icon" @click="showRuleModal('minimumAmount')">
							<text class="question-mark">？</text>
						</view>
					</view>
					<view v-else>
						<text class="info-money-num">当前可提现余额{{ pool }}元，</text>
						<text class="info-money-all" @click="getAll">全部提现</text>
					</view>
				</view>
				<view :class="['tx' + (is_post ? '-active' : '')]"><button @click="handleShowModel">提现</button></view>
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
			
			<!-- 规则说明弹窗 -->
			<u-modal :show="showRuleModalVisible" :title="ruleModalTitle" confirmText="我已知晓" 
				@confirm="showRuleModalVisible = false" confirmColor="#ff1e0f">
				<view class="slot-content">
					<rich-text :nodes="ruleModalContent"></rich-text>
				</view>
			</u-modal>
			
			<!-- 深色模式切换按钮 -->
			<view class="theme-toggle" @click="toggleTheme">
				<text class="theme-icon">{{ darkMode ? '☀️' : '🌙' }}</text>
				<text class="theme-text">{{ darkMode ? '浅色模式' : '深色模式' }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
	name: 'withdraw',
	data() {
		return {
			pool: 0,
			extract: '',
			service_fee: 0.0,
			showModal: false,
			showRuleModalVisible: false,
			showNotification: false,
			showProgress: false,
			notificationText: '',
			ruleModalTitle: '',
			ruleModalContent: '',
			progressPercent: 0,
			progressText: '',
			darkMode: false,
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
			// 提现规则
			withdrawRules: {
				minAmount: 10,
				maxAmount: 5000,
				feeRate: 0.005,
				minFee: 1
			}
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
			// 检查系统主题
			this.checkSystemTheme();
			setTimeout(() => {
				uni.hideLoading();
			}, 500);
			// 模拟显示通知
			this.showNotificationMessage('请输入提现金额，最低' + this.lowest + '元起');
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
		// 计算提现手续费
		calculateFee(amount) {
			const fee = amount * this.withdrawRules.feeRate;
			return Math.max(fee, this.withdrawRules.minFee);
		}
			// 显示规则说明弹窗
			showRuleModal(type) {
				let title = '';
				let content = '';
				
				switch(type) {
					case 'rules':
						title = '提现规则';
						content = `
							<p>1. 最低提现金额：${this.withdrawRules.minAmount}元</p>
							<p>2. 最高提现金额：${this.withdrawRules.maxAmount}元/次</p>
							<p>3. 提现手续费：${(this.withdrawRules.feeRate * 100).toFixed(1)}%，最低${this.withdrawRules.minFee}元</p>
							<p>4. 提现时间：工作日9:00-18:00</p>
							<p>5. 到账时间：1-3个工作日</p>
						`;
						break;
					case 'fees':
						title = '手续费说明';
						content = `
							<p>1. 提现手续费为提现金额的${(this.withdrawRules.feeRate * 100).toFixed(1)}%</p>
							<p>2. 最低手续费为${this.withdrawRules.minFee}元</p>
							<p>3. 手续费将从提现金额中扣除</p>
						`;
						break;
					case 'limits':
						title = '提现限额';
						content = `
							<p>1. 单次最低提现：${this.withdrawRules.minAmount}元</p>
							<p>2. 单次最高提现：${this.withdrawRules.maxAmount}元</p>
							<p>3. 每日最高提现：10000元</p>
							<p>4. 每月最高提现：50000元</p>
						`;
						break;
					default:
						console.error('无效的规则类型:', type);
						return;
				}
				
				this.ruleModalTitle = title;
				this.ruleModalContent = content;
				this.showRuleModalVisible = true;
			},
			// 模拟提现进度
		simulateWithdrawProgress() {
			this.showProgress = true;
			this.progressPercent = 0;
			this.progressText = '提交申请中...';
			
			// 模拟进度更新
			const progressSteps = [
				{ percent: 25, text: '审核中...', delay: 1000 },
				{ percent: 50, text: '处理中...', delay: 1500 },
				{ percent: 75, text: '打款中...', delay: 2000 },
				{ percent: 100, text: '完成！', delay: 1000 }
			];
			
			let stepIndex = 0;
			const updateProgress = () => {
				if (stepIndex < progressSteps.length) {
					const step = progressSteps[stepIndex];
					this.progressPercent = step.percent;
					this.progressText = step.text;
					stepIndex++;
					setTimeout(updateProgress, step.delay);
				} else {
					// 进度完成
					setTimeout(() => {
						this.showProgress = false;
						this.showNotificationMessage('提现申请已提交，等待审核');
						setTimeout(() => {
							uni.navigateBack();
						}, 1000);
					}, 1000);
				}
			};
			
			updateProgress();
		},
			stopKeyborad() {
				uni.hideKeyboard();
			},
			keyboradKey(key) {
			// 限制输入长度，防止溢出
			const currentValue = this.extract.toString();
			if (currentValue.length < 10) {
				// 防止以多个零开头
				if (currentValue === '0') {
					this.extract = key;
				} else {
					this.extract = currentValue + key;
				}
				this.checkMoney();
			}
		},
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
			checkMoney() {
			const amount = parseFloat(this.extract);
			const withdrawable = parseFloat(this.pool) || 0;
			
			if (!amount || isNaN(amount) || amount <= 0) {
				this.is_lowest = true;
				this.is_out = false;
				this.is_post = false;
				this.showNotificationMessage('请输入有效的提现金额');
				return;
			}
			
			if (amount > withdrawable) {
				this.is_out = true;
				this.is_lowest = false;
				this.is_post = false;
				this.showNotificationMessage(`提现金额不能超过可提现余额${withdrawable.toFixed(2)}元`);
				return;
			}
			
			if (amount < this.withdrawRules.minAmount) {
				this.is_lowest = true;
				this.is_out = false;
				this.is_post = false;
				this.showNotificationMessage(`最低提现金额为${this.withdrawRules.minAmount}元`);
				return;
			}
			
			if (amount > this.withdrawRules.maxAmount) {
				this.is_out = true;
				this.is_lowest = false;
				this.is_post = false;
				this.showNotificationMessage(`最高提现金额为${this.withdrawRules.maxAmount}元`);
				return;
			}
			
			this.is_out = false;
			this.is_lowest = false;
			this.is_post = true;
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
				// 显示提现进度
				this.simulateWithdrawProgress();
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
	
	.ithui-content.dark-mode .withdraw {
		background-color: #2d2d2d;
	}
	
	.ithui-content.dark-mode .withdraw-head {
		background-color: #3d3d3d;
	}
	
	.ithui-content.dark-mode .withdraw-body {
		background-color: #3d3d3d;
	}
	
	.ithui-content.dark-mode .withdraw-head-way-1 {
		color: #cccccc;
	}
	
	.ithui-content.dark-mode .withdraw-head-way-2 {
		color: #999999;
	}
	
	.ithui-content.dark-mode .input-money .t-input {
		color: #ffffff;
	}
	
	.ithui-content.dark-mode .info-money-num {
		color: #cccccc;
	}
	
	.ithui-content.dark-mode .info-money-all {
		color: #4a90e2;
	}
	
	.ithui-content.dark-mode .keyboard {
		background: #3d3d3d;
	}
	
	.ithui-content.dark-mode .keyboard-item {
		background: #4d4d4d;
		color: #ffffff;
		border-color: #5d5d5d;
	}
</style>

<style lang="scss" scoped>
	::v-deep .u-modal__content {
		justify-content: flex-start;
	}
	
	/* 提现进度条样式 */
	.progress-container {
		background-color: #f7f7f7;
		padding: 30rpx;
		margin: 20rpx 0;
		border-radius: 10rpx;
	}
	
	.progress-title {
		font-size: 28rpx;
		color: #333;
		margin-bottom: 20rpx;
		text-align: center;
	}
	
	.progress-bar {
		width: 100%;
		height: 12rpx;
		background-color: #e0e0e0;
		border-radius: 6rpx;
		overflow: hidden;
		margin-bottom: 15rpx;
	}
	
	.progress-fill {
		height: 100%;
		background: linear-gradient(to right, #ff8440, #ff1e0f);
		border-radius: 6rpx;
		transition: width 0.3s ease;
	}
	
	.progress-text {
		font-size: 24rpx;
		color: #666;
		text-align: center;
	}
	
	/* 金额输入错误提示样式 */
	.info-money-error {
		display: flex;
		align-items: center;
		color: #ff1e0f !important;
	}
	
	.info-icon {
		width: 36rpx;
		height: 36rpx;
		background-color: #ff1e0f;
		color: white;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-left: 15rpx;
		cursor: pointer;
		font-size: 24rpx;
	}
	
	.question-mark {
		font-weight: bold;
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
	
	.ithui-content.dark-mode .progress-container {
		background-color: #3d3d3d;
	}
	
	.ithui-content.dark-mode .progress-title {
		color: #ffffff;
	}
	
	.ithui-content.dark-mode .progress-bar {
		background-color: #5d5d5d;
	}
	
	.ithui-content.dark-mode .progress-text {
		color: #cccccc;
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
