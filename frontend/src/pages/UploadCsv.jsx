import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import api from '../services/api';

export const UploadCsv = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState([]);
    const [headers, setHeaders] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [alert, setAlert] = useState(null);

    const parsePreview = (file) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target.result;
            const rows = text.split('\n').filter(r => r.trim());
            if (rows.length === 0) return;
            const hdrs = rows[0].split(',').map(h => h.trim().replace(/"/g, ''));
            const dataRows = rows.slice(1, 6).map(row =>
                row.split(',').map(c => c.trim().replace(/"/g, ''))
            );
            setHeaders(hdrs);
            setPreview(dataRows);
        };
        reader.readAsText(file);
    };

    const onDrop = useCallback((accepted, rejected) => {
        if (rejected.length > 0) {
            setAlert({ type: 'error', msg: 'Only CSV files are accepted.' });
            return;
        }
        if (accepted.length > 0) {
            setFile(accepted[0]);
            parsePreview(accepted[0]);
            setAlert(null);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'text/csv': ['.csv'] },
        maxFiles: 1,
    });

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setProgress(0);
        setAlert(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (e) => {
                    const pct = Math.round((e.loaded * 100) / e.total);
                    setProgress(pct);
                },
            });
            const records = response.data.data?.records;
            setAlert({ type: 'success', msg: `✅ Successfully uploaded ${file.name} with ${records?.toLocaleString() ?? '?'} records!` });
            setFile(null);
            setPreview([]);
            setHeaders([]);
        } catch (err) {
            setAlert({ type: 'error', msg: err.response?.data?.error || 'Upload failed. Please try again.' });
        } finally {
            setUploading(false);
            setProgress(0);
        }
    };

    return (
        <div className="animate-in fade-in duration-500 max-w-4xl mx-auto w-full">
            <div className="mb-8 border-b-2 border-obsidian pb-6">
                <h1 className="text-4xl font-extrabold text-obsidian mb-2 tracking-tight font-serif">Upload Data</h1>
                <p className="text-gray-600 font-bold uppercase tracking-widest text-sm">Drag and drop your CSV file to import it</p>
            </div>

            {alert && (
                <div className={`mb-6 p-4 border-2 flex items-start gap-4 font-bold shadow-[4px_4px_0_0_#0f0f11] transition-all duration-300
                    ${alert.type === 'success'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-red-50 border-red-500 text-red-800'}`}>
                    <span className="text-xl leading-none">{alert.type === 'success' ? '✨' : '⚠️'}</span>
                    <span>{alert.msg}</span>
                </div>
            )}

            {/* Dropzone */}
            <div
                {...getRootProps()}
                className={`p-12 text-center cursor-pointer border-2 border-dashed transition-all duration-300 mb-8 bg-white
                            ${isDragActive
                        ? 'border-gold bg-marble shadow-brutal-gold scale-[1.02]'
                        : 'border-obsidian hover:bg-marble shadow-brutal-black hover:shadow-brutal-black-lg hover:-translate-y-1 hover:-translate-x-1'}`}
            >
                <input {...getInputProps()} />
                <div className="w-20 h-20 mx-auto bg-gold border-2 border-obsidian shadow-[4px_4px_0_0_#0f0f11] flex items-center justify-center mb-6">
                    <span className={`text-4xl transition-transform duration-300 ${isDragActive ? 'scale-125' : ''}`}>
                        {isDragActive ? '🎯' : '📁'}
                    </span>
                </div>
                <h3 className="text-2xl font-bold text-obsidian mb-2 font-serif">
                    {isDragActive ? 'Drop your CSV here!' : 'Drag & drop your CSV file here'}
                </h3>
                <p className="text-gray-600 font-medium">
                    or <span className="text-gold-dark font-bold underline decoration-2 underline-offset-4">click to browse</span> · Only .csv files accepted
                </p>
            </div>

            {/* File Info */}
            {file && (
                <div className="card p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-l-8 border-l-gold">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-marble border-2 border-obsidian flex items-center justify-center text-xl shadow-[2px_2px_0_0_#0f0f11]">
                            📄
                        </div>
                        <div>
                            <div className="text-obsidian font-bold text-lg mb-1 truncate max-w-[200px] sm:max-w-xs">{file.name}</div>
                            <div className="text-gray-500 font-bold text-xs tracking-widest uppercase">
                                {(file.size / 1024).toFixed(1)} KB <span className="mx-2">•</span> {headers.length} columns
                            </div>
                        </div>
                    </div>
                    <button
                        className="text-red-600 font-bold hover:bg-red-50 p-2 border-2 border-transparent hover:border-red-600 hover:shadow-[2px_2px_0_0_#dc2626] transition-all"
                        onClick={(e) => { e.stopPropagation(); setFile(null); setPreview([]); setHeaders([]); }}
                        title="Remove file"
                    >
                        ✕ Remove
                    </button>
                </div>
            )}

            {/* Preview */}
            {headers.length > 0 && (
                <div className="card p-6 mb-8 overflow-hidden">
                    <h3 className="text-sm font-bold text-obsidian mb-4 uppercase tracking-widest flex items-center gap-2">
                        <span className="text-gold text-lg">👀</span> Data Preview <span className="text-gray-500 normal-case tracking-normal">(First 5 rows)</span>
                    </h3>
                    <div className="overflow-x-auto custom-scrollbar pb-2">
                        <table className="w-full whitespace-nowrap text-left text-sm border-2 border-obsidian">
                            <thead>
                                <tr className="bg-marble border-b-2 border-obsidian">
                                    {headers.map((h, i) => (
                                        <th key={`${h}-${i}`} className="px-4 py-3 text-obsidian font-bold tracking-widest uppercase border-r-2 border-obsidian last:border-r-0">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-obsidian">
                                {preview.map((row, i) => (
                                    <tr key={i} className="hover:bg-marble transition-colors bg-white">
                                        {row.map((cell, j) => (
                                            <td key={j} className="px-4 py-3 text-obsidian font-medium border-r-2 border-obsidian last:border-r-0">
                                                {cell || <em className="text-gray-400">empty</em>}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Progress bar */}
            {uploading && (
                <div className="mb-6 card p-6">
                    <div className="flex justify-between items-center mb-3">
                        <span className="text-obsidian font-bold text-sm tracking-widest uppercase">Uploading Data...</span>
                        <span className="text-obsidian font-extrabold">{progress}%</span>
                    </div>
                    <div className="h-4 w-full bg-white border-2 border-obsidian overflow-hidden shadow-[inset_2px_2px_0_0_rgba(0,0,0,0.1)]">
                        <div
                            className="h-full bg-gold border-r-2 border-obsidian relative"
                            style={{ width: `${progress}%`, transition: 'width 0.3s ease' }}
                        >
                            <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                        </div>
                    </div>
                </div>
            )}

            <button
                className="w-full btn py-4 text-lg"
                onClick={handleUpload}
                disabled={!file || uploading}
            >
                {uploading ? (
                    <span className="flex items-center justify-center gap-3">
                        <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                    </span>
                ) : '🚀 Start Import'}
            </button>
        </div>
    );
};
