
import { DashboardState, DepartmentData, PeriodData, TimePeriod } from './types';

export const DEPARTMENTS = [
  '技术研发部',
  '市场营销部',
  '客户服务部',
  '产品设计部',
  '人力资源部'
];

export const PERIODS: { value: TimePeriod; label: string }[] = [
  { value: 'current-month', label: '本月' },
  { value: 'last-month', label: '上个月' },
  { value: 'current-quarter', label: '本季度' },
  { value: 'last-quarter', label: '上季度' },
  { value: 'current-year', label: '本年度' },
];

export const PRINCIPLES = [
  { title: '控编制', desc: '优化人员配置，避免编制浪费', color: 'text-blue-400' },
  { title: '优结构', desc: '优化前后台配比，合理设置官兵比例', color: 'text-green-400' },
  { title: '增人效', desc: '提升人均效能，优化人工成本', color: 'text-purple-400' },
  { title: '涨收入', desc: '提升核心骨干薪酬，增强激励效果', color: 'text-orange-400' },
];

export const TEN_QUESTIONS = [
  "部门编制是否饱和？",
  "关键岗位是否有AB角？",
  "人员结构是否呈正态分布？",
  "高绩效人才占比是否达标？",
  "是否存在冗余汇报层级？",
  "人均产出是否持续增长？",
  "新员工留存率是否健康？",
  "培训投入产出比是否合理？",
  "核心骨干流失率是否可控？",
  "外包人员比例是否合规？"
];

// Mock Data Generator
const generateDeptData = (idPrefix: string): DepartmentData[] => {
  return DEPARTMENTS.map((dept, idx) => ({
    id: `${idPrefix}-${idx}`,
    name: dept,
    perCapitaOutput: Math.floor(Math.random() * 200) + 100, // 100-300
    managementRate: Number((Math.random() * 20 + 10).toFixed(1)), // 10-30%
    projectConfig: Number((Math.random() * 5 + 5).toFixed(1)), // 5-10
    officerSoldierRatio: Number((Math.random() * 4 + 2).toFixed(1)), // 2-6
    frontBackRatio: Number((Math.random() * 2 + 1).toFixed(1)), // 1-3
    newTalentRate: Number((Math.random() * 30 + 10).toFixed(1)), // 10-40%
    efficiencyIndex: Number((Math.random() * 100).toFixed(1)), // 0-100
  }));
};

const generatePeriodData = (multiplier: number): PeriodData => ({
  kpis: [
    { id: '1', title: '人均产值', value: 285 * multiplier, target: 300 * multiplier, unit: '万元' },
    { id: '2', title: '管理费率', value: 32.6, target: 30, unit: '%' },
    { id: '3', title: '平均项目配置', value: 8.2, target: 7.5, unit: '人' },
    { id: '4', title: '官兵比', value: 4.3, target: 5.0, unit: '1:N' }
  ],
  departments: generateDeptData('dept'),
  chartData: {
    trend: Array.from({ length: 6 }).map((_, i) => ({
      name: `T-${5-i}`,
      actual: Math.floor(Math.random() * 100) + 200 * multiplier,
      target: 250 * multiplier,
    })),
    distribution: [
      { name: '优秀', value: 30 },
      { name: '良好', value: 45 },
      { name: '中等', value: 15 },
      { name: '待提升', value: 10 },
    ],
    quarterly: [
      { name: 'Q1', value: 220 * multiplier, target: 240 * multiplier },
      { name: 'Q2', value: 260 * multiplier, target: 260 * multiplier },
      { name: 'Q3', value: 280 * multiplier, target: 290 * multiplier },
      { name: 'Q4', value: 310 * multiplier, target: 320 * multiplier },
    ]
  }
});

export const INITIAL_DATA: DashboardState = {
  'current-month': generatePeriodData(1),
  'last-month': generatePeriodData(0.9),
  'current-quarter': generatePeriodData(3),
  'last-quarter': generatePeriodData(2.8),
  'current-year': generatePeriodData(12),
};
