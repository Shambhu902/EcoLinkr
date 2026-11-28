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
    <div className="space-y-8 py-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121214] text-[#C6F432] text-xs font-mono">
          <BookOpen className="w-3.5 h-3.5" />
          CPCB-Aligned Material Taxonomy
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          E-Waste Catalog & Hazardous Material Directory
        </h1>
        <p className="text-sm text-[#A1A1AA] max-w-2xl leading-relaxed">
          Comprehensive scientific classification, precious metal yields, hazard protocols, and transparent base pricing across electronic waste streams.
        </p>
      </div>

      {/* Filter Row */}
      <div className="borderless-card p-4 bg-[#121214] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search material, copper, lithium, gold..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#19191C] text-white text-xs placeholder-[#71717A]"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-white text-xs"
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
            className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-white text-xs"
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
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="borderless-card p-12 text-center text-xs text-[#A1A1AA] bg-[#121214]">
          No catalog items match your search filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((item) => (
            <NextLink
              key={item._id}
              href={`/catalog/${item._id}`}
              className="borderless-card-interactive overflow-hidden flex flex-col justify-between group"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-[10px]">
                    {item.categoryName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] ${
                      item.hazardClassification === 'CRITICAL'
                        ? 'bg-red-500/20 text-red-400'
                        : item.hazardClassification === 'HIGH'
                        ? 'bg-[#F5E6CC]/20 text-[#F5E6CC]'
                        : 'bg-[#006B70]/20 text-[#C6F432]'
                    }`}
                  >
                    {item.hazardClassification} HAZARD
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#C6F432] transition-colors line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Hazardous Substances tags */}
                {item.hazardousSubstances && item.hazardousSubstances.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.hazardousSubstances.slice(0, 3).map((sub: string) => (
                      <span
                        key={sub}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-[#19191C] text-[#A1A1AA] font-mono"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-[#141416] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Base Spot Rate</div>
                  <div className="text-lg font-bold font-mono text-white">
                    ₹{item.basePricePerUnit} / {item.unit}
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-[#19191C] group-hover:bg-[#C6F432] group-hover:text-[#0B0B0C] text-xs font-semibold text-white transition-colors flex items-center gap-1">
                  Specifications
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
