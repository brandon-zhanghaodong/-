import React, { useRef, ChangeEvent } from 'react';
import * as XLSX from 'xlsx';
import { DepartmentData } from '../types';
import { Download, Upload, Trash2, PlusCircle, Save } from 'lucide-react';

interface DataTableProps {
  data: DepartmentData[];
  onUpdate: (data: DepartmentData[]) => void;
}

export const DataTable: React.FC<DataTableProps> = ({ data, onUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Departments");
    XLSX.writeFile(wb, "HR_Efficiency_Data.xlsx");
  };

  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsName = wb.SheetNames[0];
      const ws = wb.Sheets[wsName];
      const jsonData = XLSX.utils.sheet_to_json(ws) as DepartmentData[];
      
      // Basic validation/sanitization could go here
      const sanitized = jsonData.map((item, idx) => ({
        ...item,
        id: item.id || `imported-${Date.now()}-${idx}`
      }));
      
      onUpdate(sanitized);
    };
    reader.readAsBinaryString(file);
    
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除该部门数据吗？')) {
      onUpdate(data.filter(d => d.id !== id));
    }
  };

  const handleAdd = () => {
    const newDept: DepartmentData = {
      id: `new-${Date.now()}`,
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

  const handleCellChange = (id: string, field: keyof DepartmentData, value: string | number) => {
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
                <td className="px-4 py-2">
                   <input 
                    type="number" 
                    value={row.perCapitaOutput}
                    onChange={(e) => handleCellChange(row.id, 'perCapitaOutput', Number(e.target.value))}
                    className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full"
                  />
                </td>
                <td className="px-4 py-2">
                  <input 
                    type="number" 
                    value={row.managementRate}
                    onChange={(e) => handleCellChange(row.id, 'managementRate', Number(e.target.value))}
                    className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full"
                  />
                </td>
                <td className="px-4 py-2">
                  <input 
                    type="number" 
                    value={row.projectConfig}
                    onChange={(e) => handleCellChange(row.id, 'projectConfig', Number(e.target.value))}
                    className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full"
                  />
                </td>
                <td className="px-4 py-2">
                  <input 
                    type="number" 
                    value={row.officerSoldierRatio}
                    onChange={(e) => handleCellChange(row.id, 'officerSoldierRatio', Number(e.target.value))}
                    className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full"
                  />
                </td>
                <td className="px-4 py-2">
                  <input 
                    type="number" 
                    value={row.frontBackRatio}
                    onChange={(e) => handleCellChange(row.id, 'frontBackRatio', Number(e.target.value))}
                    className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full"
                  />
                </td>
                <td className="px-4 py-2">
                  <input 
                    type="number" 
                    value={row.newTalentRate}
                    onChange={(e) => handleCellChange(row.id, 'newTalentRate', Number(e.target.value))}
                    className="bg-transparent border-none focus:ring-1 focus:ring-cyan-500 rounded w-full"
                  />
                </td>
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
