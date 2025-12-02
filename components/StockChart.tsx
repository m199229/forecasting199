import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend
} from 'recharts';
import { StockDataPoint } from '../types';

interface StockChartProps {
  data: StockDataPoint[];
}

const StockChart: React.FC<StockChartProps> = ({ data }) => {
  // Calculate domain for Y-Axis to make chart look dynamic
  const minPrice = Math.min(...data.map(d => d.low || d.close || 0)) * 0.95;
  const maxPrice = Math.max(...data.map(d => d.high || d.close || 0)) * 1.05;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const point = payload[0].payload;
      return (
        <div className="bg-slate-800 border border-slate-700 p-3 rounded shadow-xl text-xs">
          <p className="font-bold text-slate-200 mb-1">{label}</p>
          <p className="text-blue-400">Close: ${point.close.toFixed(2)}</p>
          {point.type === 'forecast' && (
             <div className="mt-1 border-t border-slate-700 pt-1">
               <p className="text-emerald-400">Confidence Interval:</p>
               <p className="text-slate-400">${point.lowerBound?.toFixed(2)} - ${point.upperBound?.toFixed(2)}</p>
             </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[500px] bg-slate-900/50 rounded-xl border border-slate-800 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorHistorical" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
          
          <XAxis 
            dataKey="date" 
            stroke="#64748b" 
            tick={{fontSize: 12}} 
            tickFormatter={(value) => {
              const d = new Date(value);
              return `${d.getMonth()+1}/${d.getDate()}`;
            }}
          />
          
          <YAxis 
            domain={[minPrice, maxPrice]} 
            stroke="#64748b" 
            tick={{fontSize: 12}}
            tickFormatter={(val) => `$${val}`}
          />
          
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ paddingTop: '20px' }}/>

          {/* Historical Area */}
          <Area 
            type="monotone" 
            dataKey="close" 
            data={data.filter(d => d.type === 'historical')}
            stroke="#3b82f6" 
            fillOpacity={1} 
            fill="url(#colorHistorical)" 
            name="Historical Data"
            strokeWidth={2}
          />

          {/* Forecast Area - We connect it to the last historical point usually, but for simplicity we render separate lines */}
          <Area 
            type="monotone" 
            dataKey="close" 
            data={data.filter(d => d.type === 'forecast')}
            stroke="#10b981" 
            strokeDasharray="5 5"
            fillOpacity={1} 
            fill="url(#colorForecast)" 
            name="AI Prediction (Gemini 3.0)"
            strokeWidth={2}
          />
          
          {/* Confidence Interval Area (Invisible stroke, just fill) */}
          <Area
             dataKey="upperBound"
             data={data.filter(d => d.type === 'forecast')}
             stroke="none"
             fill="#10b981"
             fillOpacity={0.1}
             name="Confidence Range"
          />
          
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StockChart;
