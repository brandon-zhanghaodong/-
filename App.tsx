
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, RefreshCw, Filter, Calendar, TrendingUp, Users, DollarSign, Activity, CheckCircle2, Download
} from 'lucide-react';
import { INITIAL_DATA, PERIODS, PRINCIPLES, TEN_QUESTIONS, DEPARTMENTS } from './constants';
import { DashboardState, DepartmentData, TimePeriod } from './types';
import { KPICard } from './components/KPICard';
import { ChartsSection } from './components/ChartsSection';
import { DataTable } from './components/DataTable';
import { generateDashboardHtml } from './exportUtils';

const App: React.FC = () => {
  const [currentPeriod, setCurrentPeriod] = useState<TimePeriod>('current-month');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [dashboardData, setDashboardData] = useState<DashboardState>(INITIAL_DATA);
  const [isAnimating, setIsAnimating] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('hr_dashboard_data_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Simple migration check: if kpis is missing (old version), reset or migrate
        if (parsed['current-month'] && !Array.isArray(parsed['current-month'].kpis)) {
          console.warn("Detected old data format, resetting to default.");
          setDashboardData(INITIAL_DATA);
        } else {
          setDashboardData(parsed);
        }
      } catch (e) {
        console.error("Failed to load local data", e);
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('hr_dashboard_data_v2', JSON.stringify(dashboardData));
  }, [dashboardData]);

  const handleRefresh = () => {
    setIsAnimating(true);
    // Simulate refresh delay
    setTimeout(() => setIsAnimating(false), 800);
  };

  const handleExportHtml = () => {
    const htmlContent = generateDashboardHtml(dashboardData);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hr_dashboard_offline.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentData = useMemo(() => {
    const periodData = dashboardData[currentPeriod];
    
    // Filter department list for the table
    const filteredDepts = selectedDept === 'all' 
      ? periodData.departments 
      : periodData.departments.filter(d => d.name === selectedDept);

    return {
      ...periodData,
      departments: filteredDepts
    };
  }, [dashboardData, currentPeriod, selectedDept]);

  const updateKPIValue = (id: string, val: number) => {
    setDashboardData(prev => ({
      ...prev,
      [currentPeriod]: {
        ...prev[currentPeriod],
        kpis: prev[currentPeriod].kpis.map(k => k.id === id ? { ...k, value: val } : k)
      }
    }));
  };

  const updateKPITitle = (id: string, title: string) => {
    setDashboardData(prev => ({
      ...prev,
      [currentPeriod]: {
        ...prev[currentPeriod],
        kpis: prev[currentPeriod].kpis.map(k => k.id === id ? { ...k, title } : k)
      }
    }));
  };

  const deleteKPI = (id: string) => {
    setDashboardData(prev => ({
      ...prev,
      [currentPeriod]: {
        ...prev[currentPeriod],
        kpis: prev[currentPeriod].kpis.filter(k => k.id !== id)
      }
    }));
  };

  const updateDepartmentData = (newDepts: DepartmentData[]) => {
    setDashboardData(prev => {
      let updatedFullList = [...prev[currentPeriod].departments];
      
      if (selectedDept === 'all') {
        updatedFullList = newDepts;
      } else {
        newDepts.forEach(updatedDept => {
          const idx = updatedFullList.findIndex(d => d.id === updatedDept.id);
          if (idx !== -1) updatedFullList[idx] = updatedDept;
        });
      }

      return {
        ...prev,
        [currentPeriod]: {
          ...prev[currentPeriod],
          departments: updatedFullList
        }
      };
    });
  };

  // Determine grid columns based on KPI count for optimization
  const kpiCount = currentData.kpis.length;
  let gridColsClass = "grid-cols-1 md:grid-cols-2";
  if (kpiCount >= 4) gridColsClass += " lg:grid-cols-4";
  else if (kpiCount === 3) gridColsClass += " lg:grid-cols-3";
  else if (kpiCount === 2) gridColsClass += " lg:grid-cols-2";
  else if (kpiCount === 1) gridColsClass += " lg:grid-cols-1";

  return (
    <div className="min-h-screen pb-10">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-cyan-600 p-2 rounded-lg shadow-lg shadow-cyan-500/20">
              <LayoutDashboard className="text-white" size={24} />
            </div>
            <div className="flex flex-col md:flex-row md:items-baseline md:gap-3">
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                人力资源效能看板
              </h1>
              <span className="text-[10px] text-slate-500 font-light hidden md:block">
                (由知识星球：AI时代的HR创建)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Export HTML Button */}
            <button 
              onClick={handleExportHtml}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded transition-colors shadow-lg"
              title="下载独立HTML文件以供分享"
            >
              <Download size={14} /> 
              下载离线版 (HTML)
            </button>

            {/* Filters */}
            <div className="hidden md:flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
              <Calendar size={16} className="text-slate-400 ml-2 mr-2" />
              <select 
                value={currentPeriod} 
                onChange={(e) => setCurrentPeriod(e.target.value as TimePeriod)}
                className="bg-transparent text-sm text-slate-200 focus:outline-none py-1 pr-2 cursor-pointer"
              >
                {PERIODS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>

            <div className="hidden md:flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
              <Filter size={16} className="text-slate-400 ml-2 mr-2" />
              <select 
                value={selectedDept} 
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-transparent text-sm text-slate-200 focus:outline-none py-1 pr-2 cursor-pointer"
              >
                <option value="all">全部部门</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <button 
              onClick={handleRefresh}
              className={`p-2 rounded-full hover:bg-slate-800 text-cyan-400 transition-all ${isAnimating ? 'animate-spin' : ''}`}
            >
              <RefreshCw size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Iron Laws Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: '效益铁律', rule: '利润增速 ＞ 人工成本增速', icon: TrendingUp, color: 'text-emerald-400', border: 'border-emerald-500/30' },
            { label: '规模铁律', rule: '销售收入增速 ＞ 人工成本增速', icon: DollarSign, color: 'text-blue-400', border: 'border-blue-500/30' },
            { label: '效能铁律', rule: '人均效能增速 ＞ 人工成本增速', icon: Activity, color: 'text-purple-400', border: 'border-purple-500/30' },
            { label: '管费铁律', rule: '管理费增速 ＞ 人工成本增速', icon: Users, color: 'text-orange-400', border: 'border-orange-500/30' },
          ].map((law, idx) => (
            <div key={idx} className={`bg-slate-800/40 border ${law.border} p-4 rounded-lg flex items-center gap-4`}>
              <div className={`p-3 rounded-full bg-slate-900 ${law.color}`}>
                <law.icon size={20} />
              </div>
              <div>
                <h4 className={`font-bold text-sm ${law.color}`}>{law.label}</h4>
                <p className="text-xs text-slate-400 mt-1">{law.rule}</p>
              </div>
            </div>
          ))}
        </div>

        {/* KPI Cards (Dynamic Grid) */}
        <div className={`grid gap-6 mb-8 ${gridColsClass}`}>
          {currentData.kpis.map((kpi) => (
            <KPICard 
              key={kpi.id}
              id={kpi.id}
              title={kpi.title}
              value={kpi.value}
              target={kpi.target}
              unit={kpi.unit}
              onUpdateValue={(v) => updateKPIValue(kpi.id, v)}
              onUpdateTitle={(t) => updateKPITitle(kpi.id, t)}
              onDelete={() => deleteKPI(kpi.id)}
            />
          ))}
        </div>

        {/* Four Principles */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {PRINCIPLES.map((p, i) => (
             <div key={i} className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-4 rounded-xl text-center hover:scale-105 transition-transform duration-300">
               <h3 className={`text-xl font-bold mb-2 ${p.color}`}>{p.title}</h3>
               <p className="text-xs text-slate-400">{p.desc}</p>
             </div>
          ))}
        </div>

        {/* Charts */}
        <ChartsSection data={currentData} />

        {/* Bottom Section: Table & Questions */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Main Data Table */}
          <div className="lg:col-span-3 h-[600px]">
            <DataTable 
              data={currentData.departments} 
              onUpdate={updateDepartmentData}
            />
          </div>

          {/* Ten Questions Sidebar */}
          <div className="lg:col-span-1 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-5 h-[600px] overflow-y-auto">
            <h3 className="text-slate-300 font-medium mb-4 flex items-center gap-2">
              <span className="w-1 h-4 bg-orange-500 rounded-full"></span>
              每日编制十问
            </h3>
            <div className="space-y-3">
              {TEN_QUESTIONS.map((q, i) => (
                <div key={i} className="flex gap-3 items-start group p-2 hover:bg-slate-700/30 rounded-lg transition-colors cursor-default">
                  <div className="mt-1 min-w-[16px]">
                    <CheckCircle2 size={16} className="text-slate-600 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <p className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors">{q}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
