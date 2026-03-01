import React, { useState, useEffect } from 'react';
import api from '../services/api';

export const ViewData = () => {
    const [datasets, setDatasets] = useState([]);
    const [selectedDataset, setSelectedDataset] = useState(null);
    const [data, setData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [loadingDatasets, setLoadingDatasets] = useState(true);
    const [loadingData, setLoadingData] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        api.get('/datasets')
            .then(r => {
                setDatasets(r.data.data);
                if (r.data.data.length > 0) setSelectedDataset(r.data.data[0]);
            })
            .catch(() => setError('Failed to load datasets'))
            .finally(() => setLoadingDatasets(false));
    }, []);

    useEffect(() => {
        if (!selectedDataset) return;
        setLoadingData(true);
        api.get(`/datasets/${selectedDataset.id}/data`, { params: { page, limit, search: debouncedSearch } })
            .then(r => {
                const td = r.data.data;
                setData(td);
                if (td.length > 0) setColumns(Object.keys(td[0]).filter(c => c !== 'id'));
                else setColumns([]);
                setTotalPages(r.data.pagination.pages);
                setTotalRecords(r.data.pagination.total);
            })
            .catch(() => setError('Failed to load dataset data'))
            .finally(() => setLoadingData(false));
    }, [selectedDataset, page, limit, debouncedSearch]);

    const handleDelete = async () => {
        if (!window.confirm(`Delete dataset "${selectedDataset?.name}"?`)) return;
        try {
            await api.delete(`/datasets/${selectedDataset.id}`);
            const remaining = datasets.filter(d => d.id !== selectedDataset.id);
            setDatasets(remaining);
            setSelectedDataset(remaining[0] || null);
            setData([]); setColumns([]);
        } catch { alert('Failed to delete'); }
    };

    const downloadCSV = () => {
        if (!data.length) return;
        const rows = [columns.join(',')];
        data.forEach(row => rows.push(columns.map(c => `"${String(row[c] ?? '').replace(/"/g, '""')}"`).join(',')));
        const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = `${selectedDataset?.name || 'data'}.csv`; a.click();
    };

    return (
        <div className="animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b-2 border-obsidian pb-6">
                <h1 className="text-4xl font-extrabold text-obsidian tracking-tight flex items-center gap-3 font-serif">
                    <span className="text-gold">📋</span> Database View
                </h1>
                {datasets.length > 0 && (
                    <div className="relative w-full md:w-72 shadow-brutal-black">
                        <select
                            className="w-full appearance-none bg-marble border-2 border-obsidian text-obsidian font-bold text-sm px-4 py-3 pr-10 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold transition-colors cursor-pointer"
                            value={selectedDataset?.id || ''}
                            onChange={e => { setSelectedDataset(datasets.find(d => d.id === +e.target.value)); setPage(1); }}
                        >
                            {datasets.map(d => <option key={d.id} value={d.id} className="bg-white text-obsidian">{d.name}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-obsidian border-l-2 border-obsidian bg-gold">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                        </div>
                    </div>
                )}
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-2 border-red-600 shadow-[4px_4px_0_0_#dc2626] text-red-600 font-bold text-sm flex items-start gap-3">
                    <span className="text-xl leading-none">⚠️</span>
                    <span>{error}</span>
                </div>
            )}

            {datasets.length === 0 && !loadingDatasets ? (
                <div className="card text-center py-16 px-6 border-2 border-obsidian border-dashed bg-marble">
                    <div className="text-5xl mb-4 opacity-50 grayscale">📭</div>
                    <h3 className="text-2xl font-bold text-obsidian mb-2 font-serif">No datasets found</h3>
                    <p className="text-gray-600 font-medium">Upload a CSV file to get started and view your data here.</p>
                </div>
            ) : selectedDataset ? (
                <div className="card overflow-hidden">
                    {/* Toolbar */}
                    <div className="bg-marble border-b-2 border-obsidian p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="px-3 py-1 text-xs font-bold bg-gold border-2 border-obsidian text-obsidian shadow-[2px_2px_0_0_#0f0f11]">
                                {totalRecords.toLocaleString()} records
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                            <div className="relative flex-grow sm:flex-grow-0 hidden sm:block shadow-[2px_2px_0_0_#0f0f11]">
                                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-obsidian">🔍</span>
                                <input
                                    className="w-full sm:w-56 bg-white border-2 border-obsidian text-obsidian font-bold text-sm pl-10 pr-4 py-2 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold placeholder-gray-500 transition-colors"
                                    placeholder="Search data..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                            </div>
                            <button
                                className="px-4 py-2 bg-white border-2 border-obsidian hover:bg-gold text-obsidian font-bold transition-all shadow-[2px_2px_0_0_#0f0f11] hover:shadow-[4px_4px_0_0_#0f0f11] hover:-translate-y-0.5 hover:-translate-x-0.5 flex items-center gap-2"
                                onClick={downloadCSV}
                            >
                                ⬇️ Export
                            </button>
                            <button
                                className="px-4 py-2 bg-red-50 border-2 border-red-600 hover:bg-red-600 hover:text-white text-red-600 font-bold transition-all shadow-[2px_2px_0_0_#dc2626] hover:shadow-[4px_4px_0_0_#dc2626] hover:-translate-y-0.5 hover:-translate-x-0.5 flex items-center gap-2"
                                onClick={handleDelete}
                            >
                                🗑️ Delete
                            </button>
                        </div>
                    </div>

                    {/* Mobile Search - Visible only on small screens */}
                    <div className="sm:hidden p-4 border-b-2 border-obsidian bg-marble shadow-inner">
                        <div className="relative shadow-[2px_2px_0_0_#0f0f11]">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-obsidian">🔍</span>
                            <input
                                className="w-full bg-white border-2 border-obsidian text-obsidian font-bold text-sm pl-10 pr-4 py-2 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold placeholder-gray-500 transition-colors"
                                placeholder="Search data..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Table Area */}
                    <div className="overflow-x-auto relative min-h-[300px] custom-scrollbar bg-white">
                        {loadingData && (
                            <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 backdrop-blur-sm">
                                <div className="flex items-center gap-3 px-6 py-4 bg-marble border-2 border-obsidian shadow-brutal-black font-bold text-obsidian">
                                    <svg className="animate-spin h-6 w-6 text-gold" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    <span>Loading data...</span>
                                </div>
                            </div>
                        )}
                        {data.length > 0 ? (
                            <table className="w-full whitespace-nowrap text-left text-sm border-2 border-obsidian">
                                <thead>
                                    <tr className="bg-marble border-b-2 border-obsidian">
                                        {columns.map((c, i) => (
                                            <th key={c} className="px-5 py-4 text-obsidian font-bold uppercase tracking-wider border-r-2 border-obsidian last:border-r-0 text-xs text-nowrap">
                                                {c}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y-2 divide-obsidian">
                                    {data.map((row, i) => (
                                        <tr key={row.id || i} className="hover:bg-marble/50 transition-colors group">
                                            {columns.map(c => (
                                                <td key={c} className="px-5 py-3 text-gray-800 font-medium border-r-2 border-obsidian last:border-r-0 group-hover:text-obsidian transition-colors">
                                                    {row[c] !== null && row[c] !== undefined ? row[c] : <em className="text-gray-400">null</em>}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : !loadingData ? (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-500 font-bold">
                                No records match your search.
                            </div>
                        ) : null}
                    </div>

                    {/* Pagination */}
                    <div className="bg-marble border-t-2 border-obsidian px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <span className="text-sm text-gray-600 font-bold uppercase tracking-widest">Page <span className="font-extrabold text-obsidian">{page}</span> of <span className="font-extrabold text-obsidian">{totalPages}</span></span>
                        <div className="flex gap-2">
                            <button
                                className={`px-4 py-2 font-bold transition-all border-2 border-obsidian ${page === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none border-gray-300' : 'bg-white text-obsidian hover:bg-gold shadow-[2px_2px_0_0_#0f0f11] hover:-translate-y-0.5 hover:-translate-x-0.5'}`}
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                            >
                                ← Prev
                            </button>
                            <button
                                className={`px-4 py-2 font-bold transition-all border-2 border-obsidian ${page >= totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none border-gray-300' : 'bg-white text-obsidian hover:bg-gold shadow-[2px_2px_0_0_#0f0f11] hover:-translate-y-0.5 hover:-translate-x-0.5'}`}
                                disabled={page >= totalPages}
                                onClick={() => setPage(p => p + 1)}
                            >
                                Next →
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
};
