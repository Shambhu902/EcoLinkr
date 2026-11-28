'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { marketplaceApi, catalogApi } from '@/lib/api';
import {
  ShoppingBag,
  Search,
  MapPin,
  PlusCircle,
  Crosshair,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { PageLoader, Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { LatLng, getCurrentPosition, distanceKm, formatDistance, isValidCoord } from '@/lib/geo';

export default function MarketplacePage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('');

  // Buyer location -> distance + nearest sort
  const [myPos, setMyPos] = useState<LatLng | null>(null);
  const [sortNearest, setSortNearest] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [locating, setLocating] = useState(false);

  const locateMe = async () => {
    if (myPos) {
      setSortNearest((v) => !v);
      return;
    }
    setLocating(true);
    setGeoError('');
    try {
      const p = await getCurrentPosition();
      setMyPos({ lat: p.lat, lng: p.lng });
      setSortNearest(true);
      toast.success('Showing listings nearest to you.');
    } catch (e: any) {
      setGeoError(e.message || 'Unable to get your location.');
      toast.error(e.message || 'Unable to get your location. Check your browser location permission.');
    } finally {
      setLocating(false);
    }
  };

  const distanceOf = (item: any): number | null => {
    const c = item.location?.coordinates;
    return myPos && isValidCoord(c) ? distanceKm(myPos, c) : null;
  };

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
        toast.error((err as any)?.message || 'Failed to load marketplace listings. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredListings = [...listings].filter((item) => {
    const matchesCategory = !selectedCategory || item.categoryId === selectedCategory;
    const matchesCondition = !selectedCondition || item.condition === selectedCondition;
    const matchesSearch =
      !searchTerm ||
      item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location?.city?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesCondition && matchesSearch;
  });
  if (sortNearest && myPos) {
    filteredListings.sort(
      (a, b) => (distanceOf(a) ?? Infinity) - (distanceOf(b) ?? Infinity)
    );
  }

  return (
    <div className="w-full space-y-6 py-4">
      {/* Header */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#2E7D32]">E-Waste Exchanges</span>
          <h1 className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-[#1F2933] uppercase mt-1">
            Electronic Waste Marketplace
          </h1>
          <p className="text-xs font-mono text-[#4B5563] mt-1">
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
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-4 relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search material type, city, keywords..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs placeholder-[#6B7280] focus:border-[#2E7D32] focus:outline-none font-mono"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            className={`w-full ${sortNearest ? 'btn-primary' : 'btn-secondary'} text-[10px] py-2.5`}
          >
            {locating ? <Spinner className="w-3.5 h-3.5" /> : <Crosshair className="w-3.5 h-3.5" />}
            {locating ? 'Locating…' : sortNearest ? 'Nearest first' : 'Sort by nearest'}
          </button>
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono focus:border-[#2E7D32] focus:outline-none"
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
            className="w-full px-3 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs font-mono capitalize focus:border-[#2E7D32] focus:outline-none"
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

      {geoError && <div className="text-xs text-red-600 font-mono">{geoError}</div>}

      {/* Listings Grid */}
      {loading ? (
        <PageLoader label="Loading marketplace inventory..." />
      ) : filteredListings.length === 0 ? (
        <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-12 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-[#5B7F3A] mx-auto" />
          <h3 className="text-base font-mono font-bold text-[#1F2933]">No material listings yet.</h3>
          <p className="text-xs font-mono text-[#4B5563] max-w-md mx-auto">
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
              className="border border-[#FFFFFF] bg-[#EFEDE6] hover:border-[#2E7D32] transition-colors flex flex-col justify-between group"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-2 py-0.5 bg-[#FFFFFF] border border-[#E8E5DD] text-[#2E7D32] text-[10px] uppercase">
                    {item.categoryName}
                  </span>
                  <span className="text-[#4B5563]">
                    {item.unit === 'UNIT' ? `${item.quantity} Units` : `${item.weight} kg`}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold font-mono text-[#1F2933] group-hover:text-[#2E7D32] transition-colors line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#4B5563] line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-[#6B7280] font-mono">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#2E7D32]" />
                    <span>
                      {item.location?.city || 'Delhi NCR'}
                      {distanceOf(item) !== null && ` · ${formatDistance(distanceOf(item)!)}`}
                    </span>
                  </div>
                  <span className="text-[#1B5E20] text-[11px]">
                    {item.offersCount || 0} Bid(s)
                  </span>
                </div>
              </div>

              <div className="px-5 py-3 bg-[#FFFFFF] border-t border-[#E8E5DD] flex items-center justify-between">
                <div>
                  <div className="text-[9px] uppercase font-mono text-[#6B7280]">Benchmark Value</div>
                  <div className="text-base font-bold font-mono text-[#2E7D32]">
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
