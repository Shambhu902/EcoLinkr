'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { marketplaceApi, catalogApi } from '@/lib/api';
import {
  ShoppingBag,
  Search,
  MapPin,
  PlusCircle,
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
    <div className="w-full space-y-6 py-4">
      {/* Header */}
      <div className="border border-[#202620] bg-[#191D19] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#39FF14]">E-Waste Exchanges</span>
          <h1 className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-[#F4F6F1] uppercase mt-1">
            Electronic Waste Marketplace
          </h1>
          <p className="text-xs font-mono text-[#A2AAA0] mt-1">
            Browse verified e-waste lots, evaluate benchmark rates, and place competitive bids.
          </p>
        </div>

        {user?.role === 'COLLECTOR' && (
          <NextLink
            href="/collector/create-listing"
            className="btn-primary self-start sm:self-auto text-xs font-mono"
          >
            <PlusCircle className="w-4 h-4" />
            Create Material Listing
          </NextLink>
        )}
      </div>

      {/* Filter Bar */}
      <div className="border border-[#202620] bg-[#191D19] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-[#737C73] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search material type, city, keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs placeholder-[#737C73] focus:border-[#39FF14] focus:outline-none font-mono"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs font-mono focus:border-[#39FF14] focus:outline-none"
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
            className="w-full px-3 py-2.5 bg-[#111311] border border-[#202620] text-[#F4F6F1] text-xs font-mono capitalize focus:border-[#39FF14] focus:outline-none"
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
        <div className="py-20 text-center border border-[#202620] bg-[#191D19]">
          <div className="inline-block w-6 h-6 border-2 border-[#39FF14] border-t-transparent animate-spin"></div>
          <p className="text-xs font-mono text-[#737C73] mt-2">Loading marketplace inventory...</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="border border-[#202620] bg-[#191D19] p-12 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-[#657D45] mx-auto" />
          <h3 className="text-base font-mono font-bold text-[#F4F6F1]">No material listings yet.</h3>
          <p className="text-xs font-mono text-[#A2AAA0] max-w-md mx-auto">
            {searchTerm || selectedCategory || selectedCondition
              ? 'No listings matched your active filter criteria.'
              : 'Your listings and public marketplace inventory will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredListings.map((item) => (
            <NextLink
              key={item._id}
              href={`/marketplace/${item._id}`}
              className="border border-[#202620] bg-[#191D19] hover:border-[#39FF14] transition-colors flex flex-col justify-between group"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-2 py-0.5 bg-[#202620] border border-[#292F29] text-[#39FF14] text-[10px] uppercase">
                    {item.categoryName}
                  </span>
                  <span className="text-[#A2AAA0]">
                    {item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold font-mono text-[#F4F6F1] group-hover:text-[#39FF14] transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#A2AAA0] line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#737C73] font-mono">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#39FF14]" />
                    <span>{item.location?.city || 'Delhi NCR'}</span>
                  </div>
                  <span className="text-[#A3FF12] text-[11px]">
                    {item.offersCount || 0} Bid(s)
                  </span>
                </div>
              </div>

              <div className="px-5 py-3 bg-[#202620] border-t border-[#292F29] flex items-center justify-between">
                <div>
                  <div className="text-[9px] uppercase font-mono text-[#737C73]">Benchmark Value</div>
                  <div className="text-base font-bold font-mono text-[#39FF14]">
                    ₹{item.estimatedValue?.toLocaleString('en-IN') || 0}
                  </div>
                </div>
                <span className="btn-secondary text-[10px] py-1.5 px-3">
                  Inspect Lot →
                </span>
              </div>
            </NextLink>
          ))}
        </div>
      )}
    </div>
  );
}
