'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import dynamic from 'next/dynamic';
const LocationMap = dynamic(() => import('@/components/LocationMap'), { ssr: false });
import { useAuth } from '@/context/AuthContext';
import { catalogApi, marketplaceApi, aiApi } from '@/lib/api';
import {
  PackagePlus,
  Sparkles,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  DollarSign,
  ShieldAlert,
  Save,
  Send,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import { Spinner } from '@/components/ui/Spinner';

export default function CreateListingPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Categories & Materials
  const [categories, setCategories] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('mobile-devices');
  const [materialId, setMaterialId] = useState('');
  const [weight, setWeight] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(1);
  const [unit, setUnit] = useState<'KG' | 'UNIT'>('KG');
  const [condition, setCondition] = useState('working');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState(
    'https://images.unsplash.com/photo-1511707171634-5f897ff025a5?auto=format&fit=crop&w=600&q=80'
  );
  const [address, setAddress] = useState(user?.address?.street || 'Industrial Area Phase 1');
  const [city, setCity] = useState(user?.address?.city || 'New Delhi');
  const [state, setState] = useState(user?.address?.state || 'Delhi');
  const [pincode, setPincode] = useState(user?.address?.pincode || '110001');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    user?.address?.coordinates?.lat != null && user?.address?.coordinates?.lng != null
      ? { lat: user.address.coordinates.lat, lng: user.address.coordinates.lng }
      : null
  );

  // AI & Valuation State
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiPrediction, setAiPrediction] = useState<any | null>(null);
  const [aiClassificationId, setAiClassificationId] = useState<string | null>(null);
  const [valuationData, setValuationData] = useState<any | null>(null);
  const [isValuating, setIsValuating] = useState(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittingDraft, setSubmittingDraft] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login?redirect=/collector/create-listing');
      return;
    }

    async function loadCatalog() {
      try {
        const [catRes, matRes]: any = await Promise.all([
          catalogApi.getCategories().catch(() => ({ categories: [] })),
          catalogApi.getMaterials().catch(() => ({ materials: [] })),
        ]);
        if (catRes.categories) setCategories(catRes.categories);
        if (matRes.materials) {
          setMaterials(matRes.materials);
          if (matRes.materials.length > 0) {
            setMaterialId(matRes.materials[0]._id);
            setCategoryId(matRes.materials[0].categoryId);
            setUnit(matRes.materials[0].unit || 'KG');
          }
        }
      } catch (err) {
        console.error('Failed to load catalog data:', err);
        toast.error('Failed to load catalog data. Please refresh the page.');
      } finally {
        setLoadingInitial(false);
      }
    }

    if (isAuthenticated) {
      loadCatalog();
    }
  }, [isAuthenticated, isLoading, router]);

  // Recalculate valuation on change
  useEffect(() => {
    if (!materialId) return;

    let isMounted = true;
    async function fetchValuation() {
      setIsValuating(true);
      try {
        const res: any = await catalogApi.getValuation({
          materialId,
          weight,
          quantity,
          condition,
          city,
          state,
        });
        if (isMounted && res.valuation) {
          setValuationData(res.valuation);
        }
      } catch (err: any) {
        if (isMounted) toast.error(err?.message || 'Could not calculate valuation. Please check your inputs.');
      } finally {
        if (isMounted) setIsValuating(false);
      }
    }

    fetchValuation();
    return () => {
      isMounted = false;
    };
  }, [materialId, weight, quantity, condition, city, state]);

  // Handle Material Selection
  const handleMaterialChange = (matId: string) => {
    setMaterialId(matId);
    const selected = materials.find((m) => m._id === matId);
    if (selected) {
      setCategoryId(selected.categoryId);
      setUnit(selected.unit || 'KG');
      if (!title) {
        setTitle(`Lot of ${selected.name}`);
      }
    }
  };

  // Run AI Image Classification
  const handleAiInspection = async () => {
    setAiAnalyzing(true);
    setErrorMsg('');
    try {
      const res: any = await aiApi.classifyImage({
        imageUrl: photoUrl,
        hints: title || 'electronic scrap',
      });
      if (res.prediction) {
        setAiPrediction(res.prediction);
        toast.success('AI inspection complete. Review the suggested classification.');
        setAiClassificationId(res.classificationId);
        if (res.prediction.category) {
          setCategoryId(res.prediction.category);
          const matchingMat = materials.find((m) => m.categoryId === res.prediction.category);
          if (matchingMat) {
            setMaterialId(matchingMat._id);
            setUnit(matchingMat.unit || 'KG');
          }
        }
        if (res.prediction.suggestedCondition) {
          setCondition(res.prediction.suggestedCondition);
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'AI inspection service temporarily unavailable.');
    } finally {
      setAiAnalyzing(false);
    }
  };

  const handleConfirmAiSuggestion = async (confirmed: boolean) => {
    if (aiClassificationId) {
      try {
        await aiApi.submitFeedback(aiClassificationId, {
          userConfirmed: confirmed,
          userCorrectedCategory: categoryId,
        });
      } catch (e) {}
    }
  };

  const handleSubmit = async (isDraft = false) => {
    if (!title.trim()) {
      setErrorMsg('Please provide a descriptive listing title.');
      toast.error('Please provide a descriptive listing title.');
      return;
    }
    if (!materialId) {
      setErrorMsg('Please select a material type.');
      toast.error('Please select a material type.');
      return;
    }

    setIsSubmitting(true);
    setSubmittingDraft(isDraft);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const selectedMat = materials.find((m) => m._id === materialId);
      const payload = {
        title: title.trim(),
        categoryId,
        categoryName: selectedMat?.categoryName || 'E-Waste',
        materialId,
        materialCode: selectedMat?.materialCode,
        materialName: selectedMat?.name || title,
        description,
        weight: Number(weight) || 1,
        quantity: Number(quantity) || 1,
        unit,
        condition,
        estimatedValue: valuationData?.estimatedValue || 0,
        photos: [photoUrl],
        location: {
          address,
          city,
          state,
          pincode,
          coordinates: coords || { lat: 28.6139, lng: 77.209 },
        },
        isDraft,
        status: isDraft ? 'DRAFT' : 'AVAILABLE',
      };

      const res: any = await marketplaceApi.createListing(payload);
      if (res.success) {
        setSuccessMsg(
          isDraft
            ? 'Listing saved as draft successfully.'
            : 'Listing published to marketplace. Authorized recyclers may now place bids.'
        );
        toast.success(
          isDraft ? 'Listing saved as draft.' : 'Listing published to the marketplace.'
        );
        setTimeout(() => {
          router.push('/dashboard/collector');
        }, 1200);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to create listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6 py-4">
      {/* Top Header */}
      <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#4B5563] hover:text-[#2E7D32] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-[#1F2933] uppercase">
            Create Material Listing
          </h1>
          <p className="text-xs font-mono text-[#4B5563] mt-1">
            Register electronic scrap lots for algorithmic valuation and certified recycler bidding.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-[#FFFFFF] border-l-4 border-red-500 text-red-300 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-[#FFFFFF] border-l-4 border-[#2E7D32] text-[#1F2933] text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2E7D32]" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Main Form (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Material & Classification */}
          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-4 font-mono">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#2E7D32] font-bold flex items-center gap-2">
              <PackagePlus className="w-4 h-4 text-[#2E7D32]" />
              Material Identification
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs uppercase text-[#4B5563]">
                Listing Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Batch of 15 Industrial Server Motherboards"
                className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs uppercase text-[#4B5563]">
                  Material Taxonomy
                </label>
                <select
                  value={materialId}
                  onChange={(e) => handleMaterialChange(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs focus:border-[#2E7D32] focus:outline-none"
                >
                  {materials.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.materialCode || m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase text-[#4B5563]">
                  Physical Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-xs focus:border-[#2E7D32] focus:outline-none"
                >
                  <option value="brandNew">Brand New / Sealed</option>
                  <option value="working">Working / Intact</option>
                  <option value="minorFlaws">Minor Flaws / Cosmetic Defect</option>
                  <option value="broken">Broken / Non-Functional</option>
                  <option value="scrapOnly">Scrap Only / Board Level</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {unit === 'UNIT' ? (
                <div className="space-y-1.5">
                  <label className="text-xs uppercase text-[#4B5563]">
                    Quantity (Units)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs uppercase text-[#4B5563]">
                    Declared Weight (KG)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                    className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs uppercase text-[#4B5563]">
                  Photo Evidence URL
                </label>
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase text-[#4B5563]">
                Material Description & Condition Notes
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail brand, serials, physical condition, and battery disconnection..."
                className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* AI Assistance Module */}
          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-4 font-mono">
            <div className="flex items-center justify-between pb-2 border-b border-[#FFFFFF]">
              <h2 className="text-xs font-mono uppercase tracking-wider text-[#2E7D32] font-bold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2E7D32]" />
                AI Vision Assistant
              </h2>
              <button
                type="button"
                onClick={handleAiInspection}
                disabled={aiAnalyzing}
                className="btn-secondary text-[11px] py-1 px-3"
              >
                {aiAnalyzing && <Spinner className="w-3.5 h-3.5" />}
                {aiAnalyzing ? 'Analyzing photo...' : 'Inspect with AI Vision'}
              </button>
            </div>

            {aiPrediction && (
              <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#2E7D32] font-bold">
                    Detected: {aiPrediction.categoryName} ({Math.round(aiPrediction.confidence * 100)}% confidence)
                  </span>
                  <span className="badge-muted text-[10px]">
                    {aiPrediction.modelEngine}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4B5563]">
                  <div>
                    <span className="text-[#1F2933]">Recoverable: </span>
                    {aiPrediction.recoverableMetals?.slice(0, 3).join(', ')}
                  </div>
                  <div>
                    <span className="text-[#1F2933]">Hazard Rating: </span>
                    {aiPrediction.hazardousMaterials?.slice(0, 3).join(', ')}
                  </div>
                </div>

                <p className="text-xs text-[#1B5E20] italic">
                  &ldquo;{aiPrediction.safetyAdvisory}&rdquo;
                </p>

                <div className="flex items-center gap-2 pt-2 border-t border-[#FFFFFF] text-xs">
                  <span className="text-[#6B7280]">Feedback:</span>
                  <button
                    type="button"
                    onClick={() => handleConfirmAiSuggestion(true)}
                    className="px-2.5 py-1 bg-[#FFFFFF] border border-[#2E7D32]/40 text-[#2E7D32] hover:bg-[#2E7D32]/20 text-[10px]"
                  >
                    Confirm Accurate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmAiSuggestion(false)}
                    className="px-2.5 py-1 bg-[#FFFFFF] border border-[#E8E5DD] text-[#4B5563] hover:text-[#1F2933] text-[10px]"
                  >
                    Adjust Category
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Pickup Address */}
          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-4 font-mono">
            <h2 className="text-xs uppercase tracking-wider text-[#2E7D32] font-bold">Pickup Facility Location</h2>
            <LocationMap
              editable
              value={coords}
              onChange={(pl) => {
                setCoords({ lat: pl.lat, lng: pl.lng });
                if (pl.address) setAddress(pl.address);
                if (pl.city) setCity(pl.city);
                if (pl.state) setState(pl.state);
                if (pl.pincode) setPincode(pl.pincode);
              }}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs uppercase text-[#4B5563]">
                  Street Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street / Unit / Yard"
                  className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase text-[#4B5563]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs uppercase text-[#4B5563]">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F7F5F0] border border-[#FFFFFF] text-[#1F2933] text-sm focus:border-[#2E7D32] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Valuation & Action (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border border-[#FFFFFF] bg-[#EFEDE6] p-6 space-y-6 sticky top-20 font-mono">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#2E7D32] font-bold flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#2E7D32]" />
              Valuation Engine
            </h2>

            <div className="p-4 bg-[#F7F5F0] border border-[#FFFFFF] space-y-2">
              <div className="text-[10px] uppercase text-[#6B7280]">
                Estimated Benchmark
              </div>
              <div className="text-3xl font-black text-[#2E7D32]">
                ₹{valuationData?.estimatedValue?.toLocaleString('en-IN') || 0}
              </div>

              {valuationData?.estimatedRange && (
                <div className="text-xs text-[#4B5563]">
                  Band: ₹{valuationData.estimatedRange.low?.toLocaleString('en-IN')} - ₹
                  {valuationData.estimatedRange.high?.toLocaleString('en-IN')}
                </div>
              )}

              {valuationData?.formula && (
                <div className="text-[10px] text-[#6B7280] pt-2 border-t border-[#FFFFFF]">
                  {valuationData.formula}
                </div>
              )}
            </div>

            {valuationData?.hazardClassification && (
              <div className="p-3 bg-[#F7F5F0] border border-[#FFFFFF] text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Hazard: {valuationData.hazardClassification}
                </div>
                <p className="text-[10px] text-[#4B5563] leading-normal">
                  {valuationData.safetyInstructions?.[0] || 'Store in dry place.'}
                </p>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={isSubmitting}
                className="btn-primary w-full py-3.5 text-xs font-bold"
              >
                {isSubmitting && !submittingDraft ? <Spinner /> : <Send className="w-4 h-4" />}
                {isSubmitting && !submittingDraft ? 'Publishing...' : 'Publish to Marketplace'}
              </button>

              <button
                type="button"
                onClick={() => handleSubmit(true)}
                disabled={isSubmitting}
                className="btn-secondary w-full py-2.5 text-xs"
              >
                {isSubmitting && submittingDraft ? <Spinner className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                {isSubmitting && submittingDraft ? 'Saving...' : 'Save as Draft'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
