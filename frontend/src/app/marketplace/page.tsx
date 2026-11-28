'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { marketplaceApi, catalogApi } from '@/lib/api';
import {
  ShoppingBag,
  Search,
  MapPin,
  Filter,
  PlusCircle,
  Tag,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function MarketplacePage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [listRes, catRes]: any = await Promise.all([
          marketplaceApi.getListings(),
          catalogApi.getCategories(),
        ]);
        setListings(listRes.listings || []);
        setCategories(catRes.categories || []);
      } catch (err) {
        console.error('Marketplace fetch error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredListings = listings.filter((item) => {
    const matchesCategory = !selectedCategory || item.categoryId === selectedCategory;
    const matchesCondition = !selectedCondition || item.condition === selectedCondition;
    const matchesSearch =
      !searchTerm ||
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location?.city?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesCondition && matchesSearch;
  });

  return (
    <div className="space-y-8 py-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            Electronic Waste Marketplace
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">
            Browse verified e-waste lots, evaluate benchmark values, and submit competitive purchase bids.
          </p>
        </div>

        {user?.role === 'COLLECTOR' && (
          <NextLink
            href="/dashboard/collector"
            className="px-5 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-xs hover:bg-[#B5E622] transition-colors flex items-center gap-2 self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            Add E-Waste Batch
          </NextLink>
        )}
      </div>

      {/* Filter Bar */}
      <div className="borderless-card p-4 bg-[#121214] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-5 relative">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search material type, city, keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#19191C] text-white text-xs placeholder-[#71717A]"
          />
        </div>

        <div className="sm:col-span-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-white text-xs"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedCondition}
            onChange={(e) => setSelectedCondition(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#19191C] text-white text-xs capitalize"
          >
            <option value="">All Conditions</option>
            <option value="brandNew">Brand New</option>
            <option value="working">Working</option>
            <option value="minorFlaws">Minor Flaws</option>
            <option value="broken">Broken</option>
            <option value="scrapOnly">Scrap Only</option>
          </select>
        </div>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-2 border-[#C6F432] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="borderless-card p-12 text-center space-y-3 bg-[#121214]">
          <ShoppingBag className="w-10 h-10 text-[#A1A1AA] mx-auto opacity-50" />
          <h3 className="text-base font-bold text-white">No materials match your query</h3>
          <p className="text-xs text-[#A1A1AA]">Try selecting different categories or clear your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredListings.map((item) => (
            <NextLink
              key={item._id}
              href={`/marketplace/${item._id}`}
              className="borderless-card-interactive overflow-hidden flex flex-col justify-between group"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#19191C] text-[#C6F432] font-mono text-[10px]">
                    {item.categoryName}
                  </span>
                  <span className="text-[#A1A1AA] font-mono">
                    {item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-[#C6F432] transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#A1A1AA] line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#006B70]" />
                    <span>{item.location?.city || 'Delhi NCR'}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[#F5E6CC]">
                    {item.offersCount || 0} Bid(s)
                  </span>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#141416] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-mono text-[#A1A1AA]">Catalog Benchmark</div>
                  <div className="text-lg font-bold font-mono text-white">₹{item.estimatedValue?.toLocaleString()}</div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-xs font-semibold group-hover:bg-[#B5E622] transition-colors">
                  Inspect Batch
                </span>
              </div>
            </NextLink>
          ))}
        </div>
      )}
    </div>
  );
}
