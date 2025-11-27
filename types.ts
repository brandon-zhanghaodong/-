
export type TimePeriod = 'current-month' | 'last-month' | 'current-quarter' | 'last-quarter' | 'current-year';

export interface KPIItem {
  id: string;
  title: string;
  value: number;
  target: number;
  unit: string;
}

export interface DepartmentData {
  id: string;
  name: string;
  perCapitaOutput: number;
  managementRate: number;
  projectConfig: number;
  officerSoldierRatio: number;
  frontBackRatio: number;
  newTalentRate: number;
  efficiencyIndex: number;
}

export interface PeriodData {
  kpis: KPIItem[];
  departments: DepartmentData[];
  chartData: {
    trend: { name: string; actual: number; target: number }[];
    distribution: { name: string; value: number }[];
    quarterly: { name: string; value: number; target: number }[];
  };
}

export interface DashboardState {
  [key: string]: PeriodData;
}

export interface IronLaw {
  title: string;
  formula: string;
  status: 'safe' | 'warning' | 'danger';
  trend: string;
}
