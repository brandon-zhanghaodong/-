
import { DashboardState } from './types';

export const generateDashboardHtml = (currentData: DashboardState) => {
  // 1. Safely serialize data to avoid script injection issues
  const safeData = JSON.stringify(currentData).replace(/<\/script>/g, '<\\/script>');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>人力资源效能看板 (离线版)</title>
    
    <!-- Styles: Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Libraries -->
    <!-- 1. React & ReactDOM (UMD) -->
    <script crossorigin src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js"></script>
    <script crossorigin src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js"></script>
    
    <!-- 2. Prop-types (Required for Recharts UMD sometimes) -->
    <script crossorigin src="https://cdnjs.cloudflare.com/ajax/libs/prop-types/15.8.1/prop-types.min.js"></script>

    <!-- 3. Recharts (UMD) - Using CDNJS for better stability -->
    <script crossorigin src="https://cdnjs.cloudflare.com/ajax/libs/recharts/2.12.0/Recharts.min.js"></script>
    
    <!-- 4. Babel (for JSX) -->
    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
    
    <!-- 5. SheetJS (Excel) -->
    <script src="https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js"></script>
    
    <!-- 6. Lucide React (Icons) - UMD Build -->
    <script src="https://unpkg.com/lucide-react@0.344.0/dist/umd/lucide-react.js"></script>

    <style>
      body {
        font-family: 'Inter', sans-serif;
        background: radial-gradient(circle at top, #1a2a4f, #0c1c2f);
        color: #e2e8f0;
        min-height: 100vh;
      }
      /* Custom Scrollbar */
      ::-webkit-scrollbar { width: 8px; height: 8px; }
      ::-webkit-scrollbar-track { background: #0f172a; }
      ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
      ::-webkit-scrollbar-thumb:hover { background: #475569; }
      
      #error-container { display: none; padding: 20px; background: #fee2e2; color: #991b1b; border: 1px solid #f87171; margin: 20px; rounded: 8px; }
    </style>
</head>
<body>
    <div id="error-container"></div>
    <div id="root"></div>

    <!-- Global Error Handler -->
    <script>
      window.onerror = function(message, source, lineno, colno, error) {
        var errorDiv = document.getElementById('error-container');
        errorDiv.style.display = 'block';
        errorDiv.innerHTML = '<h3>⚠️ Application Error</h3><p>' + message + '</p><p><small>' + source + ':' + lineno + '</small></p>';
        console.error('Global Error:', error);
      };
    </script>

    <script type="text/babel">
        // ==========================================
        // 1. Globals & Safe Loading
        // ==========================================
        const { useState, useEffect, useMemo, useRef } = React;
        
        // Ensure Recharts is loaded
        if (typeof window.Recharts === 'undefined') {
           throw new Error("Recharts library failed to load. Please check your internet connection.");
        }

        const { 
            LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
            PieChart, Pie, Cell, BarChart, Bar, Legend, ReferenceLine 
        } = window.Recharts;

        // SAFE ICON LOADING: Use Proxy to handle missing icons gracefully
        const LucideLib = window.lucideReact || window.lucide || {};
        const Icons = new Proxy(LucideLib, {
          get: (target, prop) => {
            if (target[prop]) return target[prop];
            // Fallback component for missing icons
            return (props) => <span style={{color: '#64748b', fontSize: '10px'}} title={\`Icon: \${String(prop)}\`}>[Icon]</span>;
          }
        });

        // Destructure icons from the Proxy
        const { 
            LayoutDashboard, RefreshCw, Filter, Calendar, TrendingUp, Users, DollarSign, Activity, 
            CheckCircle2, Download, Upload, Trash2, PlusCircle, Edit2, X, Check, Save
        } = Icons;

        // ==========================================
        // 2. Constants & Data
        // ==========================================
        
        const DEPARTMENTS = [
            '技术研发部', '市场营销部', '客户服务部', '产品设计部', '人力资源部'
        ];

        const PERIODS = [
            { value: 'current-month', label: '本月' },
            { value: 'last-month', label: '上个月' },
            { value: 'current-quarter', label: '本季度' },
            { value: 'last-quarter', label: '上季度' },
            { value: 'current-year', label: '本年度' },
        ];

        const PRINCIPLES = [
            { title: '控编制', desc: '优化人员配置，避免编制浪费', color: 'text-blue-400' },
            { title: '优结构', desc: '优化前后台配比，合理设置官兵比例', color: 'text-green-400' },
            { title: '增人效', desc: '提升人均效能，优化人工成本', color: 'text-purple-400' },
            { title: '涨收入', desc: '提升核心骨干薪酬，增强激励效果', color: 'text-orange-400' },
        ];

        const TEN_QUESTIONS = [
            "部门编制是否饱和？", "关键岗位是否有AB角？", "人员结构是否呈正态分布？",
            "高绩效人才占比是否达标？", "是否存在冗余汇报层级？", "人均产出是否持续增长？",
            "新员工留存率是否健康？", "培训投入产出比是否合理？", "核心骨干流失率是否可控？",
            "外包人员比例是否合规？"
        ];

        // INJECT DATA FROM EXPORT
        const INITIAL_DATA = ${safeData};

        // ==========================================
        // 3. Components
        // ==========================================

        // --- KPI Card ---
        const KPICard = ({ id, title, value, target, unit = '', onUpdateValue, onUpdateTitle, onDelete }) => {
            const [isEditingValue, setIsEditingValue] = useState(false);
            const [isEditingTitle, setIsEditingTitle] = useState(false);
            const [tempValue, setTempValue] = useState(value);
            const [tempTitle, setTempTitle] = useState(title);

            const percentage = target === 0 ? 0 : Math.min(100, Math.max(0, (value / target) * 100));
            const isPositive = value >= target;

            const handleSaveValue = () => {
                onUpdateValue(Number(tempValue));
                setIsEditingValue(false);
            };

            const handleSaveTitle = () => {
                if (tempTitle.trim()) {
                    onUpdateTitle(tempTitle);
                }
                setIsEditingTitle(false);
            };

            return (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-5 rounded-xl shadow-lg hover:shadow-cyan-900/20 transition-all duration-300 group relative">
                    <button 
                        onClick={(e) => { e.stopPropagation(); if(window.confirm('确认删除该指标吗?')) onDelete(); }}
                        className="absolute top-2 right-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 z-10"
                        title="删除指标"
                    >
                        <Trash2 size={14} />
                    </button>

                    <div className="flex justify-between items-start mb-2 pr-6">
                        {isEditingTitle ? (
                            <div className="flex items-center gap-1 w-full">
                                <input 
                                    type="text" 
                                    value={tempTitle}
                                    onChange={(e) => setTempTitle(e.target.value)}
                                    className="bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-slate-200 text-xs w-full focus:outline-none focus:border-cyan-500"
                                    autoFocus
                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                                />
                                <button onClick={handleSaveTitle} className="text-green-400 hover:text-green-300"><Check size={14} /></button>
                                <button onClick={() => { setTempTitle(title); setIsEditingTitle(false); }} className="text-red-400 hover:text-red-300"><X size={14} /></button>
                            </div>
                        ) : (
                            <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider flex items-center gap-2 group/title w-full">
                                {title}
                                <button 
                                    onClick={() => setIsEditingTitle(true)}
                                    className="text-slate-600 hover:text-cyan-400 opacity-0 group-hover/title:opacity-100 transition-opacity"
                                >
                                    <Edit2 size={12} />
                                </button>
                            </h3>
                        )}
                    </div>

                    <div className="flex items-center gap-2 mb-3 h-8">
                        {isEditingValue ? (
                            <div className="flex items-center gap-2">
                                <input 
                                    type="number" 
                                    value={tempValue}
                                    onChange={(e) => setTempValue(Number(e.target.value))}
                                    className="w-24 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-white text-sm focus:outline-none focus:border-cyan-500"
                                    autoFocus
                                    onKeyDown={(e) => e.key === 'Enter' && handleSaveValue()}
                                />
                                <button onClick={handleSaveValue} className="text-xs bg-cyan-600 px-2 py-1 text-white rounded hover:bg-cyan-500">OK</button>
                            </div>
                        ) : (
                            <div className="flex items-baseline gap-1 group/value cursor-pointer" onClick={() => setIsEditingValue(true)}>
                                <span className="text-3xl font-bold text-white hover:text-cyan-300 transition-colors">{Number(value).toLocaleString()}</span>
                                <span className="text-sm text-slate-400">{unit}</span>
                                <Edit2 size={12} className="text-slate-600 opacity-0 group-hover/value:opacity-100 transition-opacity ml-1" />
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-xs text-slate-400">
                            <span>目标: {target}</span>
                            <span className={\`\${isPositive ? 'text-green-400' : 'text-orange-400'}\`}>
                                {percentage.toFixed(1)}%
                            </span>
                        </div>
                        <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                            <div 
                                className={\`h-full rounded-full transition-all duration-1000 ease-out \${
                                    isPositive ? 'bg-gradient-to-r from-green-500 to-emerald-400' : 'bg-gradient-to-r from-orange-500 to-red-400'
                                }\`}
                                style={{ width: \`\${percentage}%\` }}
                            />
                        </div>
                    </div>
                </div>
            );
        };

        // --- Charts Section ---
        const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444'];

        const ChartsSection = ({ data }) => {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Trend Chart */}
                    <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-5 rounded-xl shadow-lg">
                        <h3 className="text-slate-300 font-medium mb-4 flex items-center gap-2">
                            <span className="w-1 h-4 bg-cyan-500 rounded-full"></span>
                            人均产值目标趋势
                        </h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.chartData.trend}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                                    <YAxis stroke="#94a3b8" fontSize={12} />
                                    <Tooltip 
                                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                                        itemStyle={{ color: '#e2e8f0' }}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                    <Line type="monotone" dataKey="actual" name="实际产值" stroke="#38bdf8" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                    <Line type="monotone" dataKey="target" name="目标产值" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Distribution Chart */}
                    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-5 rounded-xl shadow-lg">
                        <h3 className="text-slate-300 font-medium mb-4 flex items-center gap-2">
                            <span className="w-1 h-4 bg-green-500 rounded-full"></span>
                            组织人效分布
                        </h3>
                        <div className="h-64 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.chartData.distribution}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {data.chartData.distribution.map((entry, index) => (
                                            <Cell key={\`cell-\${index}\`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }} />
                                    <Legend verticalAlign="bottom" height={36}/>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mb-4">
                                <span className="text-2xl font-bold text-white block">100%</span>
                                <span className="text-xs text-slate-400">总分布</span>
                            </div>
                        </div>
                    </div>

                    {/* Quarterly Comparison Chart */}
                    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-5 rounded-xl shadow-lg">
                        <h3 className="text-slate-300 font-medium mb-4 flex items-center gap-2">
                            <span className="w-1 h-4 bg-yellow-500 rounded-full"></span>
                            季度数值横向对比
                        </h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.chartData.quarterly} layout="vertical" margin={{ left: 0, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                    <XAxis type="number" stroke="#94a3b8" fontSize={10} hide />
                                    <YAxis dataKey="name" type="category" width={30} stroke="#94a3b8" fontSize={12} />
                                    <Tooltip 
                                        cursor={{fill: '#334155', opacity: 0.4}}
                                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="value" name="实际" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={12} />
                                    <Bar dataKey="target" name="目标" fill="#475569" radius={[0, 4, 4, 0]} barSize={12} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Comparison Chart */}
                    <div className="lg:col-span-4 bg-slate-800/50 backdrop-blur-sm border border-slate-700 p-5 rounded-xl shadow-lg">
                        <h3 className="text-slate-300 font-medium mb-4 flex items-center gap-2">
                            <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                            各部门人效对比分析
                        </h3>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.departments} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                                    <YAxis stroke="#94a3b8" fontSize={12} />
                                    <Tooltip 
                                        cursor={{fill: '#334155', opacity: 0.4}}
                                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="perCapitaOutput" name="人均产值" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={40} />
                                    <ReferenceLine y={300} stroke="#ef4444" strokeDasharray="3 3" label={{ value: '目标线', fill: '#ef4444', fontSize: 12 }} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            );
        };

        // --- Data Table ---
        const DataTable = ({ data, onUpdate }) => {
            const fileInputRef = useRef(null);

            const handleExport = () => {
                const ws = XLSX.utils.json_to_sheet(data);
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Departments");
                XLSX.writeFile(wb, "HR_Efficiency_Data.xlsx");
            };

            const handleImport = (e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (evt) => {
                    const bstr = evt.target?.result;
                    const wb = XLSX.read(bstr, { type: 'binary' });
                    const wsName = wb.SheetNames[0];
                    const ws = wb.Sheets[wsName];
                    const jsonData = XLSX.utils.sheet_to_json(ws);
                    
                    const sanitized = jsonData.map((item, idx) => ({
                        ...item,
                        id: item.id || \`imported-\${Date.now()}-\${idx}\`
                    }));
                    
                    onUpdate(sanitized);
                };
                reader.readAsBinaryString(file);
                if (fileInputRef.current) fileInputRef.current.value = '';
            };

            const handleDelete = (id) => {
                if (window.confirm('确定要删除该部门数据吗？')) {
                    onUpdate(data.filter(d => d.id !== id));
                }
            };

            const handleAdd = () => {
                const newDept = {
                    id: \`new-\${Date.now()}\`,
                    name: '新部门',
                    perCapitaOutput: 0,
                    managementRate: 0,
                    projectConfig: 0,
                    officerSoldierRatio: 0,
                    frontBackRatio: 0,
                    newTalentRate: 0,
                    efficiencyIndex: 0
                };
                onUpdate([...data, newDept]);
            };

            const handleCellChange = (id, field, value) => {
                const newData = data.map(item => {
                    if (item.id === id) {
                        return { ...item, [field]: value };
                    }
                    return item;
                });
                onUpdate(newData);
            };

            return (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-lg overflow-hidden flex flex-col h-full">
                    <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                        <h3 className="text-slate-300 font-medium">部门效能数据明细</h3>
                        <div className="flex gap-2">
                            <button onClick={handleAdd} className="flex items-center gap-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs rounded transition-colors">
                                <PlusCircle size={14} /> 新增
                            </button>
                            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1 px-3 py-1.5 bg-slate-600 hover:bg-slate-500 text-white text-xs rounded transition-colors">
                                <Upload size={14} /> 导入
                            </button>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleImport} 
                                className="hidden" 
                                accept=".xlsx, .xls"
                            />
                            <button onClick={handleExport} className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs rounded transition-colors">
                                <Download size={14} /> 导出
                            </button>
                        </div>
                    </div>
                    
                    <div className="overflow-auto flex-1">
                        <table className="w-full text-sm text-left text-slate-300">
                            <thead className="text-xs uppercase bg-slate-900/50 text-slate-400 sticky top-0 z-10">
                                <tr>
                                    <th className="px-4 py-3">部门名称</th>
                                    <th className="px-4 py-3">人均产值</th>
                                    <th className="px-4 py-3">管理费率(%)</th>
                                    <th className="px-4 py-3">项目配置</th>
                                    <th className="px-4 py-3">官兵比</th>
                                    <th className="px-4 py-3">前后台比</th>
                                    <th className="px-4 py-3">新栋梁占比(%)</th>
                                    <th className="px-4 py-3">人效指数</th>
                                    <th className="px-4 py-3 text-center">操作</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {data.map((row) => (
                                    <tr key={row.id} className="hover:bg-slate-700/30 transition-colors group">
                                        <td className="px-4 py-2">
                                            <input 
                                                type="text" 
                                                value={row.name}
                                                onChange={(e) => handleCellChange(row.id, 'name', e.target.value)}
                                                className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full text-white"
                                            />
                                        </td>
                                        {['perCapitaOutput', 'managementRate', 'projectConfig', 'officerSoldierRatio', 'frontBackRatio', 'newTalentRate'].map(field => (
                                            <td key={field} className="px-4 py-2">
                                                <input 
                                                    type="number" 
                                                    value={row[field]}
                                                    onChange={(e) => handleCellChange(row.id, field, Number(e.target.value))}
                                                    className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full"
                                                />
                                            </td>
                                        ))}
                                        <td className="px-4 py-2 font-bold text-cyan-400">
                                            {row.efficiencyIndex}
                                        </td>
                                        <td className="px-4 py-2 text-center">
                                            <button 
                                                onClick={() => handleDelete(row.id)}
                                                className="text-slate-500 hover:text-red-400 transition-colors p-1"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        };

        // ==========================================
        // 4. Main App Component
        // ==========================================
        const App = () => {
            const [currentPeriod, setCurrentPeriod] = useState('current-month');
            const [selectedDept, setSelectedDept] = useState('all');
            const [dashboardData, setDashboardData] = useState(INITIAL_DATA);
            const [isAnimating, setIsAnimating] = useState(false);

            // Load from LocalStorage
            useEffect(() => {
                const saved = localStorage.getItem('hr_dashboard_data_v2');
                if (saved) {
                    try {
                        const parsed = JSON.parse(saved);
                        if (parsed['current-month'] && !Array.isArray(parsed['current-month'].kpis)) {
                            console.warn("Detected old data format, resetting.");
                            setDashboardData(INITIAL_DATA);
                        } else {
                            setDashboardData(parsed);
                        }
                    } catch (e) {
                        console.error("Failed to load local data", e);
                    }
                }
            }, []);

            // Save to LocalStorage
            useEffect(() => {
                localStorage.setItem('hr_dashboard_data_v2', JSON.stringify(dashboardData));
            }, [dashboardData]);

            const handleRefresh = () => {
                setIsAnimating(true);
                setTimeout(() => setIsAnimating(false), 800);
            };

            const currentData = useMemo(() => {
                const periodData = dashboardData[currentPeriod];
                const filteredDepts = selectedDept === 'all' 
                    ? periodData.departments 
                    : periodData.departments.filter(d => d.name === selectedDept);

                return {
                    ...periodData,
                    departments: filteredDepts
                };
            }, [dashboardData, currentPeriod, selectedDept]);

            // KPI Logic
            const updateKPIValue = (id, val) => {
                setDashboardData(prev => ({
                    ...prev,
                    [currentPeriod]: {
                        ...prev[currentPeriod],
                        kpis: prev[currentPeriod].kpis.map(k => k.id === id ? { ...k, value: val } : k)
                    }
                }));
            };

            const updateKPITitle = (id, title) => {
                setDashboardData(prev => ({
                    ...prev,
                    [currentPeriod]: {
                        ...prev[currentPeriod],
                        kpis: prev[currentPeriod].kpis.map(k => k.id === id ? { ...k, title } : k)
                    }
                }));
            };

            const deleteKPI = (id) => {
                setDashboardData(prev => ({
                    ...prev,
                    [currentPeriod]: {
                        ...prev[currentPeriod],
                        kpis: prev[currentPeriod].kpis.filter(k => k.id !== id)
                    }
                }));
            };

            // Department Table Logic
            const updateDepartmentData = (newDepts) => {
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

            // Dynamic grid calculation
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
                                <div className="hidden md:flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700">
                                    <Calendar size={16} className="text-slate-400 ml-2 mr-2" />
                                    <select 
                                        value={currentPeriod} 
                                        onChange={(e) => setCurrentPeriod(e.target.value)}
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
                                    className={\`p-2 rounded-full hover:bg-slate-800 text-cyan-400 transition-all \${isAnimating ? 'animate-spin' : ''}\`}
                                >
                                    <RefreshCw size={20} />
                                </button>
                            </div>
                        </div>
                    </header>

                    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        {/* Iron Laws */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            {[
                                { label: '效益铁律', rule: '利润增速 ＞ 人工成本增速', icon: TrendingUp, color: 'text-emerald-400', border: 'border-emerald-500/30' },
                                { label: '规模铁律', rule: '销售收入增速 ＞ 人工成本增速', icon: DollarSign, color: 'text-blue-400', border: 'border-blue-500/30' },
                                { label: '效能铁律', rule: '人均效能增速 ＞ 人工成本增速', icon: Activity, color: 'text-purple-400', border: 'border-purple-500/30' },
                                { label: '管费铁律', rule: '管理费增速 ＞ 人工成本增速', icon: Users, color: 'text-orange-400', border: 'border-orange-500/30' },
                            ].map((law, idx) => (
                                <div key={idx} className={\`bg-slate-800/40 border \${law.border} p-4 rounded-lg flex items-center gap-4\`}>
                                    <div className={\`p-3 rounded-full bg-slate-900 \${law.color}\`}>
                                        <law.icon size={20} />
                                    </div>
                                    <div>
                                        <h4 className={\`font-bold text-sm \${law.color}\`}>{law.label}</h4>
                                        <p className="text-xs text-slate-400 mt-1">{law.rule}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* KPIs */}
                        <div className={\`grid gap-6 mb-8 \${gridColsClass}\`}>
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

                        {/* Principles */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                            {PRINCIPLES.map((p, i) => (
                                <div key={i} className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 p-4 rounded-xl text-center hover:scale-105 transition-transform duration-300">
                                    <h3 className={\`text-xl font-bold mb-2 \${p.color}\`}>{p.title}</h3>
                                    <p className="text-xs text-slate-400">{p.desc}</p>
                                </div>
                            ))}
                        </div>

                        {/* Charts */}
                        <ChartsSection data={currentData} />

                        {/* Bottom Table & Questions */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                            <div className="lg:col-span-3 h-[600px]">
                                <DataTable 
                                    data={currentData.departments} 
                                    onUpdate={updateDepartmentData}
                                />
                            </div>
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

        // ==========================================
        // 5. Mounting
        // ==========================================
        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);
    </script>
</body>
</html>`;
};
