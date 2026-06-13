export interface EventItem {
  date: string // MM-DD
  summary: string
}

export interface EventThread {
  id: string
  title: string
  heat: number // 0-100
  events: EventItem[]
}

export interface WeekData {
  weekNumber: number
  year: number
  dateRange: string
  threads: EventThread[]
}

export interface YearData {
  year: number
  topEvents: { title: string; heat: number }[]
  allTags: string[]
}

export const weeklyData: WeekData[] = [
  {
    weekNumber: 24,
    year: 2026,
    dateRange: "6/08 - 6/14",
    threads: [
      {
        id: "t1",
        title: "嫦娥七号月球探测任务",
        heat: 98,
        events: [
          { date: "06-10", summary: "成功发射升空，开启月球南极探测任务" },
          { date: "06-12", summary: "成功进入环月轨道" },
          { date: "06-14", summary: "着陆器成功着陆月球南极，开始科学探测" },
        ],
      },
      {
        id: "t2",
        title: "全国高考成绩放榜与志愿填报",
        heat: 95,
        events: [
          { date: "06-11", summary: "各省高考成绩及分数线陆续公布" },
          { date: "06-12", summary: "考生开始填报志愿，多省份调整录取政策" },
        ],
      },
      {
        id: "t3",
        title: "粤港澳大湾区跨海通道全线贯通",
        heat: 90,
        events: [
          { date: "06-12", summary: "深中通道正式通车，大湾区交通网络进一步完善" },
        ],
      },
      {
        id: "t4",
        title: "国际人工智能峰会深圳开幕",
        heat: 88,
        events: [
          { date: "06-12", summary: "全球AI领域专家学者齐聚深圳，讨论AGI安全与治理" },
        ],
      },
      {
        id: "t5",
        title: "比特币价格突破15万美元关口",
        heat: 87,
        events: [
          { date: "06-13", summary: "比特币价格再创历史新高，市场总市值突破3万亿美元" },
        ],
      },
      {
        id: "t6",
        title: "华北地区遭遇特大暴雨袭击",
        heat: 86,
        events: [
          { date: "06-13", summary: "河北北京等地持续强降雨，多部门启动应急响应" },
        ],
      },
      {
        id: "t7",
        title: "《黑神话：悟空》销量突破3000万份",
        heat: 85,
        events: [
          { date: "06-13", summary: "国产3A游戏再创佳绩，成为年度现象级游戏作品" },
        ],
      },
      {
        id: "t8",
        title: "国产大飞机C919开通国际航线",
        heat: 84,
        events: [
          { date: "06-14", summary: "C919正式执飞北京-新加坡国际航线，国产飞机走向世界" },
        ],
      },
      {
        id: "t9",
        title: "华为发布鸿蒙PC操作系统",
        heat: 82,
        events: [
          { date: "06-14", summary: "华为正式发布HarmonyOS PC版，打破桌面OS垄断格局" },
        ],
      },
      {
        id: "t10",
        title: "世界杯亚洲区预选赛国足晋级",
        heat: 80,
        events: [
          { date: "06-14", summary: "中国男足击败对手，时隔24年再次晋级世界杯正赛" },
        ],
      },
    ],
  },
  {
    weekNumber: 23,
    year: 2026,
    dateRange: "6/01 - 6/07",
    threads: [
      {
        id: "t11",
        title: "端午假期全国出游创新高",
        heat: 92,
        events: [
          { date: "06-03", summary: "三天假期全国出游人次达3.2亿，旅游收入超2000亿" },
        ],
      },
      {
        id: "t12",
        title: "SpaceX星舰第五飞成功着陆",
        heat: 91,
        events: [
          { date: "06-04", summary: "完成第五次轨道测试飞行，成功实现陆上回收" },
          { date: "06-06", summary: "Elon Musk公布星舰第六飞计划，瞄准火星模拟着陆" },
        ],
      },
      {
        id: "t13",
        title: "全球气候行动新承诺",
        heat: 85,
        events: [
          { date: "06-05", summary: "世界环境日多国联合发布新的气候行动承诺" },
        ],
      },
      {
        id: "t14",
        title: "国产新冠mRNA疫苗获批上市",
        heat: 84,
        events: [
          { date: "06-05", summary: "国内自主研发的mRNA疫苗正式获批，针对变异株有效" },
        ],
      },
      {
        id: "t15",
        title: "OpenAI发布GPT-5模型",
        heat: 96,
        events: [
          { date: "06-07", summary: "新一代AI模型在推理和多模态能力上实现重大突破" },
        ],
      },
      {
        id: "t16",
        title: "苹果发布Vision Pro 2代",
        heat: 89,
        events: [
          { date: "06-02", summary: "新一代混合现实头显发布，重量减轻30%性能翻倍" },
        ],
      },
      {
        id: "t17",
        title: "全国多地高温预警持续",
        heat: 78,
        events: [
          { date: "06-06", summary: "华北华南多地高温突破40℃，电力供应面临挑战" },
        ],
      },
      {
        id: "t18",
        title: "2030世界杯举办地确定",
        heat: 77,
        events: [
          { date: "06-06", summary: "国际足联宣布由西班牙葡萄牙摩洛哥三国联合举办" },
        ],
      },
      {
        id: "t19",
        title: "六一儿童节庆祝活动",
        heat: 72,
        events: [
          { date: "06-01", summary: "全国各地举办丰富多样的儿童节庆祝活动" },
        ],
      },
      {
        id: "t20",
        title: "全国高考首日",
        heat: 94,
        events: [
          { date: "06-07", summary: "全国1342万考生参加高考，各地全力保障考试顺利进行" },
        ],
      },
    ],
  },
  {
    weekNumber: 22,
    year: 2026,
    dateRange: "5/25 - 5/31",
    threads: [
      {
        id: "t21",
        title: "中国空间站新一批航天员入驻",
        heat: 93,
        events: [
          { date: "05-28", summary: "神舟二十号载人飞船成功对接空间站" },
          { date: "05-30", summary: "航天员完成出舱活动，开展新型实验设备安装" },
        ],
      },
      {
        id: "t22",
        title: "特斯拉Optimus机器人量产",
        heat: 88,
        events: [
          { date: "05-26", summary: "人形机器人正式进入量产阶段，首批应用于工厂" },
        ],
      },
      {
        id: "t23",
        title: "南方多地遭遇洪涝灾害",
        heat: 86,
        events: [
          { date: "05-27", summary: "江南华南持续强降雨引发洪涝，多部门紧急抢险救灾" },
        ],
      },
      {
        id: "t24",
        title: "全国科技活动周启动",
        heat: 75,
        events: [
          { date: "05-25", summary: "以'科技强国'为主题的活动周拉开帷幕" },
        ],
      },
      {
        id: "t25",
        title: "全球首例猪肾移植患者存活超半年",
        heat: 82,
        events: [
          { date: "05-29", summary: "异种器官移植取得里程碑式进展，患者生活质量良好" },
        ],
      },
    ],
  },
]

export const yearlyData: YearData[] = [
  {
    year: 2026,
    topEvents: [
      { title: "嫦娥七号月球南极探测", heat: 98 },
      { title: "国产大飞机C919国际航线首飞", heat: 96 },
      { title: "华为鸿蒙PC发布", heat: 95 },
      { title: "GPT-5模型发布", heat: 94 },
      { title: "深中通道全线贯通", heat: 92 },
      { title: "比特币突破15万美元", heat: 91 },
      { title: "SpaceX星舰成功回收", heat: 89 },
      { title: "国足晋级世界杯", heat: 88 },
      { title: "《黑神话：悟空》销量破3000万", heat: 87 },
      { title: "全国高考改革方案落地", heat: 85 },
    ],
    allTags: [
      "AI", "航天", "芯片", "新能源", "教育", "医疗", "气候", "体育",
      "科技", "经济", "国际", "文化", "民生", "交通", "军事", "农业",
      "营商环境", "数字化转型", "乡村振兴", "碳中和", "电商", "直播",
      "自动驾驶", "量子计算", "脑机接口", "合成生物", "核聚变", "深空探测",
      "低空经济", "银发经济", "鸿蒙生态", "国产替代", "数据安全", "元宇宙",
    ],
  },
  {
    year: 2025,
    topEvents: [
      { title: "全球首例猪肾移植成功", heat: 97 },
      { title: "嫦娥六号月背采样返回", heat: 96 },
      { title: "中国GDP突破130万亿", heat: 93 },
      { title: "黑神话悟空发布", heat: 92 },
      { title: "DeepSeek引爆AI市场", heat: 91 },
      { title: "中欧电动车关税谈判达成", heat: 88 },
      { title: "TikTok禁令风波", heat: 87 },
      { title: "全球气候异常极端天气频发", heat: 86 },
      { title: "台湾问题与两岸关系新动向", heat: 85 },
      { title: "人民币国际化加速", heat: 83 },
    ],
    allTags: [
      "AI", "航天", "芯片", "新能源", "教育", "医疗", "经济",
      "科技", "国际", "文化", "民生", "交通", "关税", "电商",
    ],
  },
]
