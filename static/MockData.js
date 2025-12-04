const userData = {
	name: "ITHANG",
	headimgurl: "/static/ithang/logo.jpg",
	id: "28***06",
	phone: "136***4399",
	withdrawable: 215.25,
	coming: 255.88,
	came: 468.55,
	withdrawed: 156.32,
	commission: 120.50,
	teamEarnings: 890.30,
	monthlyEarnings: 450.20
}

const income = {
	month: [{
		order_no: 202305042514821,
		name:'完成 大冒险 任务',
		money: 20.25,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.04 15:20'
	}, {
		order_no: 202305052514523,
		name:'好友完成任务',
		money: 15.35,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.05 22:46'
	}, {
		order_no: 202305062515747,
		name:'开盲盒奖励',
		money: 37.85,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.06 12:36'
	}, {
		order_no: 202305072514141,
		name:'邀请好友奖励',
		money: 28.75,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.07 20:18'
	}, {
		order_no: 202305082514142,
		name:'每日签到奖励',
		money: 5.00,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.08 09:15'
	}, {
		order_no: 202305092514143,
		name:'分享文章奖励',
		money: 8.50,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.09 16:42'
	}],
	today: [{
		order_no: 202305102514144,
		name:'邀请好友奖励',
		money: 12.75,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.10 10:25'
	}, {
		order_no: 202305102514145,
		name:'完成日常任务',
		money: 11.75,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.10 14:38'
	}, {
		order_no: 202305102514146,
		name:'观看视频广告',
		money: 3.50,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.10 16:20'
	}],
	yesterday: [{
		order_no: 202305092515747,
		name:'邀请好友奖励',
		money: 35.85,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.09 12:36'
	}, {
		order_no: 202305092515748,
		name:'完成新手任务',
		money: 50.00,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.09 15:45'
	}, {
		order_no: 202305092515749,
		name:'推荐商品奖励',
		money: 18.20,
		status: 1,
		statusText: '已完成',
		create_time: '2023.01.09 18:12'
	}],
	list: [{
		order_no: 202305012515763,
		name:'提现成功',
		real_money: '20.00',
		money: 20.00,
		fee: '1.00',
		status: 1,
		statusText: '提现成功',
		create_time: '2023.01.01 12:36'
	}, {
		order_no: 202305022515778,
		name:'提现成功',
		real_money: '50.00',
		money: 50.00,
		fee: '2.50',
		status: 1,
		statusText: '提现成功',
		create_time: '2023.01.02 11:36'
	}, {
		order_no: 202305032515779,
		name:'提现审核中',
		real_money: '100.00',
		money: 100.00,
		fee: '5.00',
		status: 2,
		statusText: '审核中',
		create_time: '2023.01.03 14:20'
	}, {
		order_no: 202305042515780,
		name:'系统判定为作弊',
		real_money: '0.00',
		money: 58.63,
		fee: '0.00',
		status: 3,
		statusText: '提现失败',
		create_time: '2023.01.04 09:15'
	}, {
		order_no: 202305052515781,
		name:'提现成功',
		real_money: '150.00',
		money: 150.00,
		fee: '7.50',
		status: 1,
		statusText: '提现成功',
		create_time: '2023.01.05 16:45'
	}]
}

const pool = {
	pool: "215.25",
	least_money: 10,
	fee_rate: 0.005,
	min_fee: 1,
	max_amount: 5000,
	max_daily_amount: 10000,
	max_monthly_amount: 50000
}

export default {
	userData,
	incomeMonth: income.month,
	incomeToday: income.today,
	incomeYesterday: income.yesterday,
	incomeList: income.list,
	pool
}
