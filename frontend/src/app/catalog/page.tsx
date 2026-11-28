'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { catalogApi } from '@/lib/api';
import {
  BookOpen,
  Search,
  AlertTriangle,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  Cpu,
  Zap,
  Battery,
  Box,
} from 'lucide-react';

export default function CatalogPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedHazard, setSelectedHazard] = useState('');

  useEffect(() => {
    async function loadCatalog() {
      setLoading(true);
      try {
        const [catRes, matRes]: any = await Promise.all([
          catalogApi.getCategories(),
          catalogApi.getMaterials(),
        ]);
        setCategories(catRes.categories || []);
        setMaterials(matRes.materials || []);
      } catch (err) {
        console.error('Failed to load catalog:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCatalog();
  }, []);

  const filteredMaterials = materials.filter((m) => {
    const matchesCat = !selectedCat || m.categoryId === selectedCat;
    const matchesHazard = !selectedHazard || m.hazardClassification === selectedHazard;
    const matchesSearch =
      !search ||
      m.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.description?.toLowerCase().includes(search.toLowerCase()) ||
      m.hazardousSubstances?.some((sub: string) => sub.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesHazard && matchesSearch;
  });

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Header */}
      <div className="border-b border-[#202620] pb-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="inline-block w-2.5 h-2.5 bg-[#39FF14]"></span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">TAXONOMY REPOSITORY</span>
        </div>
        <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
          E-WASTE CATALOG & HAZARDOUS MATERIAL DIRECTORY
        </h1>
        <p className="text-xs text-[#A2AAA0] mt-1 font-sans max-w-3xl">
          Comprehensive scientific classification, precious metal yields, safe handling protocols, and transparent base benchmark rates across e-waste streams.
        </p>
      </div>

      {/* Filter Row */}
      <div className="card p-4 bg-[#191D19] border border-[#202620] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-6 relative">
          <Search className="w-3.5 h-3.5 text-[#737C73] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search material, copper, lithium, gold..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field w-full pl-9 pr-4 py-2 text-xs font-mono"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="input-field w-full px-3 py-2 text-xs font-mono"
          >
            <option value="">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedHazard}
            onChange={(e) => setSelectedHazard(e.target.value)}
            className="input-field w-full px-3 py-2 text-xs font-mono"
          >
            <option value="">All Hazard Classes</option>
            <option value="CRITICAL">Critical Hazard</option>
            <option value="HIGH">High Hazard</option>
            <option value="MODERATE">Moderate Hazard</option>
            <option value="LOW">Low Hazard</option>
            <option value="NONE">Non-Hazardous</option>
          </select>
        </div>
      </div>

      {/* Materials Grid */}
      {loading ? (
        <div className="w-full py-16 flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#39FF14] border-t-transparent animate-spin"></div>
          <p className="text-xs text-[#737C73] font-mono uppercase tracking-wider">Loading catalog taxonomy...</p>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="card p-12 text-center text-xs font-mono text-[#737C73] bg-[#191D19] border border-[#202620]">
          No catalog items match your search filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMaterials.map((item) => (
            <NextLink
              key={item._id}
              href={`/catalog/${item._id}`}
              className="card bg-[#191D19] border border-[#202620] hover:border-[#39FF14]/50 transition-colors flex flex-col justify-between group"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2 py-0.5 bg-[#111311] border border-[#202620] text-[#39FF14] font-mono text-[10px] uppercase">
                    {item.categoryName}
                  </span>
                  <span
                    className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${
                      item.hazardClassification === 'CRITICAL'
                        ? 'border-red-500/40 text-red-400 bg-red-950/20'
                        : item.hazardClassification === 'HIGH'
                        ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                        : 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                    }`}
                  >
                    {item.hazardClassification} HAZARD
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold font-mono text-[#F4F6F1] group-hover:text-[#39FF14] transition-colors line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#A2AAA0] line-clamp-2 mt-1 leading-relaxed font-sans">
                    {item.description}
                  </p>
                </div>

                {/* Hazardous Substances tags */}
                {item.hazardousSubstances && item.hazardousSubstances.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {item.hazardousSubstances.slice(0, 3).map((sub: string) => (
                      <span
                        key={sub}
                        className="text-[10px] px-2 py-0.5 bg-[#111311] text-[#737C73] border border-[#202620] font-mono"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-5 py-3.5 bg-[#111311] border-t border-[#202620] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-mono text-[#737C73]">Benchmark Rate</div>
                  <div className="text-base font-bold font-mono text-[#39FF14]">
                    ₹{item.basePricePerUnit} / {item.unit}
                  </div>
                </div>
                <span className="btn-secondary px-3 py-1 text-xs font-mono uppercase tracking-wider flex items-center gap-1 group-hover:bg-[#39FF14] group-hover:text-[#111311] group-hover:font-bold transition-all">
                  Specs
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </NextLink>
          ))}
        </div>
      )}
    </div>
  );
}