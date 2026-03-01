import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import api from '../services/api';

const COLORS = ['#d4af37', '#0f0f11', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#14b8a6'];

export const Charts = () => {
    const [datasets, setDatasets] = useState([]);
    const [selectedDataset, setSelectedDataset] = useState(null);
    const [data, setData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [chartType, setChartType] = useState('bar');
    const [xAxisCol, setXAxisCol] = useState('');
    const [yAxisCol, setYAxisCol] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/datasets').then(r => {
            setDatasets(r.data.data);
            if (r.data.data.length > 0) setSelectedDataset(r.data.data[0]);
        });
    }, []);

    useEffect(() => {
        if (!selectedDataset) return;
        setLoading(true);
        api.get(`/datasets/${selectedDataset.id}/data`, { params: { page: 1, limit: 200 } })
            .then(r => {
                const td = r.data.data;
                setData(td);
                if (td.length > 0) {
                    const cols = Object.keys(td[0]).filter(c => c !== 'id');
                    setColumns(cols);
                    setXAxisCol(cols[0] || '');
                    setYAxisCol(cols[1] || cols[0] || '');
                }
            })
            .finally(() => setLoading(false));
    }, [selectedDataset]);

    const pieData = useMemo(() => {
        if (chartType !== 'pie' || !data.length || !xAxisCol) return [];
        const counts = {};
        data.forEach(r => { const v = String(r[xAxisCol] ?? 'Unknown'); counts[v] = (counts[v] || 0) + 1; });
        return Object.entries(counts).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 12);
    }, [data, xAxisCol, chartType]);

    const chartData = useMemo(() => {
        if (chartType === 'pie' || !data.length || !xAxisCol || !yAxisCol) return [];
        return data.map(r => ({ ...r, [yAxisCol]: Number(r[yAxisCol]) || 0 })).slice(0, 100);
    }, [data, xAxisCol, yAxisCol, chartType]);

    const renderChart = () => {
        if (loading) return (
            <div className="flex flex-col items-center justify-center h-full gap-4">
                <span className="flex gap-2">
                    <span className="w-4 h-4 rounded-none bg-gold border border-obsidian animate-bounce shadow-[2px_2px_0_0_#0f0f11]" style={{ animationDelay: '0s' }}></span>
                    <span className="w-4 h-4 rounded-none bg-obsidian border border-obsidian animate-bounce shadow-[2px_2px_0_0_#d4af37]" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-4 h-4 rounded-none bg-marble-dark border border-obsidian animate-bounce shadow-[2px_2px_0_0_#0f0f11]" style={{ animationDelay: '0.4s' }}></span>
                </span>
                <span className="font-bold text-obsidian uppercase tracking-widest text-sm">Building visualization...</span>
            </div>
        );
        if (!data.length) return <div className="text-gray-600 font-bold italic flex items-center justify-center h-full">📭 Select a dataset to visualize data</div>;

        const commonMargin = { top: 20, right: 30, left: 20, bottom: 70 };
        const axisStyle = { fill: '#374151', fontSize: 12, fontFamily: "'Inter', sans-serif", fontWeight: 'bold' };
        const tooltipStyle = {
            backgroundColor: '#ffffff',
            border: '2px solid #0f0f11',
            borderRadius: '0px',
            boxShadow: '4px 4px 0 0 #0f0f11',
            color: '#0f0f11',
            fontWeight: 'bold'
        };

        if (chartType === 'pie') {
            return (
                <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={80} outerRadius={140} dataKey="value" nameKey="name"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            labelLine={{ stroke: '#0f0f11', strokeWidth: 2 }}
                            paddingAngle={2}
                        >
                            {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="#0f0f11" strokeWidth={2} />)}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#0f0f11' }} />
                        <Legend wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold' }} />
                    </PieChart>
                </ResponsiveContainer>
            );
        }

        if (chartType === 'line') {
            return (
                <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={chartData} margin={commonMargin}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,15,17,0.15)" vertical={false} />
                        <XAxis dataKey={xAxisCol} tick={axisStyle} angle={-45} textAnchor="end" tickMargin={10} axisLine={{ stroke: '#0f0f11', strokeWidth: 2 }} />
                        <YAxis tick={axisStyle} axisLine={{ stroke: '#0f0f11', strokeWidth: 2 }} tickLine={false} />
                        <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#0f0f11' }} />
                        <Legend wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold' }} />
                        <Line type="monotone" dataKey={yAxisCol} stroke={COLORS[0]} strokeWidth={4} dot={{ r: 5, fill: '#fff', strokeWidth: 2, stroke: '#0f0f11' }} activeDot={{ r: 8, stroke: '#0f0f11', strokeWidth: 3, fill: '#d4af37' }} />
                    </LineChart>
                </ResponsiveContainer>
            );
        }

        return (
            <ResponsiveContainer width="100%" height={400}>
                <BarChart data={chartData} margin={commonMargin}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,15,17,0.15)" vertical={false} />
                    <XAxis dataKey={xAxisCol} tick={axisStyle} angle={-45} textAnchor="end" tickMargin={10} axisLine={{ stroke: '#0f0f11', strokeWidth: 2 }} />
                    <YAxis tick={axisStyle} axisLine={{ stroke: '#0f0f11', strokeWidth: 2 }} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#0f0f11' }} cursor={{ fill: 'rgba(212,175,55,0.1)' }} />
                    <Legend wrapperStyle={{ paddingTop: '20px', fontWeight: 'bold' }} />
                    <Bar dataKey={yAxisCol} fill={COLORS[0]} stroke="#0f0f11" strokeWidth={2} radius={[0, 0, 0, 0]} barSize={40} />
                </BarChart>
            </ResponsiveContainer>
        );
    };

    return (
        <div className="animate-in fade-in duration-500">
            <h1 className="text-4xl font-extrabold text-obsidian tracking-tight mb-8 flex items-center gap-3 font-serif border-b-2 border-obsidian pb-6">
                <span className="text-gold">📊</span> Interactive Visualizations
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
                {/* Controls */}
                <div className="card p-6 h-fit bg-marble">
                    <h3 className="text-2xl font-bold text-obsidian font-serif mb-6 flex items-center gap-2 border-b-2 border-obsidian pb-3">
                        <span className="text-gold text-xl">⚙️</span> Configuration
                    </h3>

                    <div className="mb-6">
                        <label className="block text-xs font-bold text-obsidian uppercase tracking-widest mb-2">Dataset</label>
                        <div className="relative shadow-brutal-black">
                            <select
                                className="w-full appearance-none bg-white border-2 border-obsidian text-obsidian font-bold text-sm px-4 py-3 pr-10 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors cursor-pointer"
                                value={selectedDataset?.id || ''}
                                onChange={e => setSelectedDataset(datasets.find(d => d.id === +e.target.value))}
                            >
                                {datasets.map(d => <option key={d.id} value={d.id} className="bg-white text-obsidian">{d.name}</option>)}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-obsidian border-l-2 border-obsidian bg-gold">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                            </div>
                        </div>
                    </div>

                    <div className="mb-6">
                        <label className="block text-xs font-bold text-obsidian uppercase tracking-widest mb-2">Chart Type</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[['bar', '📊', 'Bar'], ['line', '📈', 'Line'], ['pie', '🥧', 'Pie']].map(([type, icon, label]) => (
                                <button
                                    key={type}
                                    className={`flex flex-col items-center p-3 border-2 border-obsidian transition-all duration-300 font-bold
                                                ${chartType === type
                                            ? 'bg-gold text-obsidian shadow-[2px_2px_0_0_#0f0f11] -translate-y-0.5 -translate-x-0.5'
                                            : 'bg-white text-gray-500 hover:bg-marble hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-[2px_2px_0_0_#0f0f11] hover:text-obsidian'}`}
                                    onClick={() => setChartType(type)}
                                >
                                    <span className="text-2xl mb-1">{icon}</span>
                                    <span className="text-xs">{label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {columns.length > 0 && (
                        <div className="space-y-4 pt-4 border-t-2 border-obsidian">
                            <div>
                                <label className="block text-xs font-bold text-obsidian uppercase tracking-widest mb-2">
                                    {chartType === 'pie' ? 'Category Column' : 'X Axis'}
                                </label>
                                <div className="relative shadow-brutal-black">
                                    <select
                                        className="w-full appearance-none bg-white border-2 border-obsidian text-obsidian font-bold text-sm px-4 py-2.5 pr-10 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors cursor-pointer"
                                        value={xAxisCol}
                                        onChange={e => setXAxisCol(e.target.value)}
                                    >
                                        {columns.map(c => <option key={c} value={c} className="bg-white text-obsidian">{c}</option>)}
                                    </select>
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-obsidian border-l-2 border-obsidian bg-marble-dark">
                                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                                    </div>
                                </div>
                            </div>

                            {chartType !== 'pie' && (
                                <div>
                                    <label className="block text-xs font-bold text-obsidian uppercase tracking-widest mb-2">
                                        Y Axis (Numeric)
                                    </label>
                                    <div className="relative shadow-brutal-black">
                                        <select
                                            className="w-full appearance-none bg-white border-2 border-obsidian text-obsidian font-bold text-sm px-4 py-2.5 pr-10 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-colors cursor-pointer"
                                            value={yAxisCol}
                                            onChange={e => setYAxisCol(e.target.value)}
                                        >
                                            {columns.map(c => <option key={c} value={c} className="bg-white text-obsidian">{c}</option>)}
                                        </select>
                                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-obsidian border-l-2 border-obsidian bg-marble-dark">
                                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Chart Area */}
                <div className="card overflow-hidden flex flex-col bg-white">
                    <div className="p-6 border-b-2 border-obsidian bg-marble flex items-center justify-between">
                        <h3 className="text-xl font-bold text-obsidian tracking-tight truncate pr-4">
                            {selectedDataset?.name ? (
                                <>Visualizing: <span className="text-gold-dark">{selectedDataset.name}</span></>
                            ) : 'Select a dataset'}
                        </h3>
                        {selectedDataset && (
                            <span className="px-3 py-1 bg-gold border-2 border-obsidian shadow-[2px_2px_0_0_#0f0f11] text-xs font-bold text-obsidian uppercase tracking-widest">
                                {data.length} records mapped
                            </span>
                        )}
                    </div>
                    <div className="flex-grow p-2 sm:p-6 relative min-h-[400px] flex items-center justify-center">
                        {renderChart()}
                    </div>
                </div>
            </div>
        </div>
    );
};
