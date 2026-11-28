'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { catalogApi, marketplaceApi, aiApi } from '@/lib/api';
import {
  PackagePlus,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  DollarSign,
  ShieldAlert,
  Save,
  Send,
} from 'lucide-react';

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
  const [address, setAddress] = useState(user?.address?.street || 'Connaught Place');
  const [city, setCity] = useState(user?.address?.city || 'New Delhi');
  const [state, setState] = useState(user?.address?.state || 'Delhi');
  const [pincode, setPincode] = useState(user?.address?.pincode || '110001');

  // AI & Valuation State
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiPrediction, setAiPrediction] = useState<any | null>(null);
  const [aiClassificationId, setAiClassificationId] = useState<string | null>(null);
  const [valuationData, setValuationData] = useState<any | null>(null);
  const [isValuating, setIsValuating] = useState(false);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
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
      } catch (err) {
        // Handle quietly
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
        setTitle(`Used ${selected.name}`);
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
        setAiClassificationId(res.classificationId);
        // Pre-fill fields if user hasn't explicitly set them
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
      setErrorMsg(err.message || 'AI inspection service temporarily unavailable.');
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
      return;
    }
    if (!materialId) {
      setErrorMsg('Please select a material type.');
      return;
    }

    setIsSubmitting(true);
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
          coordinates: { lat: 28.6139, lng: 77.209 },
        },
        isDraft,
        status: isDraft ? 'DRAFT' : 'AVAILABLE',
      };

      const res: any = await marketplaceApi.createListing(payload);
      if (res.success) {
        setSuccessMsg(
          isDraft
            ? 'Listing saved as draft successfully!'
            : 'Listing published to marketplace! Recyclers will now be able to submit bids.'
        );
        setTimeout(() => {
          router.push('/dashboard/collector');
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create listing.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <NextLink
            href="/dashboard/collector"
            className="inline-flex items-center gap-2 text-xs font-mono text-[#A1A1AA] hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Collector Dashboard
          </NextLink>
          <h1 className="text-3xl font-black text-white">Create Material Listing</h1>
          <p className="text-sm text-[#A1A1AA]">
            List electronic waste for purchase by CPCB-certified verified recyclers.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/10 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Main Form */}
        <div className="lg:col-span-8 space-y-6">
          {/* Material & Classification */}
          <div className="borderless-card p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <PackagePlus className="w-4 h-4 text-[#C6F432]" />
              Material Identification
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                Listing Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 10 Discarded Laptops & Charging Adapters"
                className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Material from Catalog
                </label>
                <select
                  value={materialId}
                  onChange={(e) => handleMaterialChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                >
                  {materials.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.name} ({m.materialCode || m.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Material Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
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
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    Quantity (Units)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                    Declared Weight (KG)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={weight}
                    onChange={(e) => setWeight(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                    className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Photo Evidence URL
                </label>
                <input
                  type="text"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                Material Description & Condition Notes
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe device condition, presence of batteries, extracted components, etc."
                className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432] resize-none"
              />
            </div>
          </div>

          {/* AI Assistance Box */}
          <div className="borderless-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C6F432]" />
                AI Vision Assistant
              </h2>
              <button
                type="button"
                onClick={handleAiInspection}
                disabled={aiAnalyzing}
                className="px-3.5 py-1.5 rounded-xl bg-[#C6F432]/10 text-[#C6F432] text-xs font-semibold hover:bg-[#C6F432]/20 transition-colors disabled:opacity-50"
              >
                {aiAnalyzing ? 'Analyzing photo...' : 'Inspect with AI'}
              </button>
            </div>

            {aiPrediction && (
              <div className="p-4 rounded-xl bg-[#19191C] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#C6F432]">
                    Detected: {aiPrediction.categoryName} ({Math.round(aiPrediction.confidence * 100)}% confidence)
                  </span>
                  <span className="text-[11px] font-mono text-[#A1A1AA] bg-[#121214] px-2 py-0.5 rounded">
                    {aiPrediction.modelEngine}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#A1A1AA]">
                  <div>
                    <span className="text-white">Recoverable: </span>
                    {aiPrediction.recoverableMetals?.slice(0, 2).join(', ')}
                  </div>
                  <div>
                    <span className="text-white">Hazard Level: </span>
                    {aiPrediction.hazardousMaterials?.slice(0, 2).join(', ')}
                  </div>
                </div>

                <p className="text-xs text-[#F5E6CC]/80 italic">
                  &ldquo;{aiPrediction.safetyAdvisory}&rdquo;
                </p>

                <div className="flex items-center gap-2 pt-1 border-t border-[#27272A]/40 text-xs">
                  <span className="text-[#A1A1AA]">Verify AI suggestion:</span>
                  <button
                    type="button"
                    onClick={() => handleConfirmAiSuggestion(true)}
                    className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                  >
                    Confirm Accurate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmAiSuggestion(false)}
                    className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 hover:bg-amber-500/30"
                  >
                    Adjust Category
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Pickup Address */}
          <div className="borderless-card p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Pickup Location</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                  Street Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street / Unit"
                  className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#19191C] text-white text-sm focus:ring-1 focus:ring-[#C6F432]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Valuation & Action */}
        <div className="lg:col-span-4 space-y-6">
          <div className="borderless-card p-6 space-y-6 sticky top-24">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#C6F432]" />
              Valuation Engine
            </h2>

            <div className="p-4 rounded-xl bg-[#19191C] space-y-3">
              <div className="text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                Estimated Value
              </div>
              <div className="text-3xl font-black text-[#C6F432]">
                ₹{valuationData?.estimatedValue?.toLocaleString('en-IN') || 0}
              </div>

              {valuationData?.estimatedRange && (
                <div className="text-xs text-[#A1A1AA] font-mono">
                  Range: ₹{valuationData.estimatedRange.low?.toLocaleString('en-IN')} - ₹
                  {valuationData.estimatedRange.high?.toLocaleString('en-IN')}
                </div>
              )}

              {valuationData?.formula && (
                <div className="text-[11px] font-mono text-[#F5E6CC]/80 pt-2 border-t border-[#27272A]/40">
                  {valuationData.formula}
                </div>
              )}
            </div>

            {valuationData?.hazardClassification && (
              <div className="p-3 rounded-xl bg-[#19191C] text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-semibold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Hazard: {valuationData.hazardClassification}
                </div>
                <p className="text-[11px] text-[#A1A1AA] leading-normal">
                  {valuationData.safetyInstructions?.[0] || 'Store in dry place.'}
                </p>
              </div>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-semibold text-sm hover:bg-[#B5E622] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? 'Publishing...' : 'Publish to Marketplace'}
              </button>

              <button
                type="button"
                onClick={() => handleSubmit(true)}
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-[#19191C] text-white font-medium text-xs hover:bg-[#202024] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                Save as Draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
