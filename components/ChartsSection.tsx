
import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend, ReferenceLine
} from 'recharts';
import { PeriodData } from '../types';

interface ChartsSectionProps {
  data: PeriodData;
}

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444'];

export const ChartsSection: React.FC<ChartsSectionProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Trend Chart (Spans 2 cols on LG) */}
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

      {/* Distribution Chart (1 col) */}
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
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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

       {/* Quarterly Comparison Chart (New Feature) */}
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

      {/* Comparison Chart (Full width on bottom row) */}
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
