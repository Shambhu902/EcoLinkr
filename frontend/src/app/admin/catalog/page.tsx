'use client';

import React, { useState, useEffect } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { catalogApi } from '@/lib/api';
import AdminNav from '@/components/AdminNav';
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  FolderTree,
  ChevronRight,
  Layers,
  Sparkles,
  RefreshCw,
  X,
  ArrowLeft,
} from 'lucide-react';

export default function AdminCatalogPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modals
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [showAddSubcategoryModal, setShowAddSubcategoryModal] = useState<string | null>(null);
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<any | null>(null);

  // Category Form State
  const [categoryForm, setCategoryForm] = useState({ id: '', name: '', description: '', icon: '' });
  const [subcategoryForm, setSubcategoryForm] = useState({ id: '', name: '', description: '' });

  // Material Form State
  const [materialForm, setMaterialForm] = useState({
    name: '',
    code: '',
    categoryId: '',
    subcategory: '',
    description: '',
    unit: 'kg',
    basePricePerUnit: 0,
    acceptedCondition: 'ANY',
    hazardClassification: 'Low',
    recyclingMethod: '',
    safetyInstructions: '',
    active: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== 'ADMIN')) {
      router.push('/login?redirect=/admin/catalog');
      return;
    }
    if (user && user.role === 'ADMIN') {
      loadCatalog();
    }
  }, [user, isAuthenticated, isLoading]);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const [catsRes, matsRes]: any = await Promise.all([
        catalogApi.getCategories(),
        catalogApi.getMaterials(),
      ]);
      setCategories(catsRes.categories || []);
      setMaterials(matsRes.materials || []);
    } catch (err: any) {
      console.error('Failed to load catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.id || !categoryForm.name) return;
    setSubmitting(true);
    try {
      await catalogApi.createCategory(categoryForm);
      setActionMessage({ type: 'success', text: `Category "${categoryForm.name}" created successfully.` });
      setShowAddCategoryModal(false);
      setCategoryForm({ id: '', name: '', description: '', icon: '' });
      await loadCatalog();
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Failed to create category.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showAddSubcategoryModal || !subcategoryForm.id || !subcategoryForm.name) return;
    setSubmitting(true);
    try {
      await catalogApi.addSubcategory(showAddSubcategoryModal, subcategoryForm);
      setActionMessage({ type: 'success', text: `Subcategory "${subcategoryForm.name}" added.` });
      setShowAddSubcategoryModal(null);
      setSubcategoryForm({ id: '', name: '', description: '' });
      await loadCatalog();
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Failed to add subcategory.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingMaterial) {
        await catalogApi.updateMaterial(editingMaterial._id || editingMaterial.id, materialForm);
        setActionMessage({ type: 'success', text: `Material "${materialForm.name}" updated successfully.` });
      } else {
        await catalogApi.createMaterial(materialForm);
        setActionMessage({ type: 'success', text: `Material "${materialForm.name}" registered successfully.` });
      }
      setShowMaterialModal(false);
      setEditingMaterial(null);
      await loadCatalog();
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Failed to save material.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMaterial = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to deactivate material "${name}"?`)) return;
    try {
      await catalogApi.deleteMaterial(id);
      setActionMessage({ type: 'success', text: `Material "${name}" deactivated.` });
      await loadCatalog();
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Failed to deactivate material.' });
    }
  };

  const openEditMaterial = (mat: any) => {
    setEditingMaterial(mat);
    setMaterialForm({
      name: mat.name || '',
      code: mat.code || '',
      categoryId: mat.categoryId || '',
      subcategory: mat.subcategory || '',
      description: mat.description || '',
      unit: mat.unit || 'kg',
      basePricePerUnit: mat.basePricePerUnit || 0,
      acceptedCondition: mat.acceptedCondition || 'ANY',
      hazardClassification: mat.hazardClassification || 'Low',
      recyclingMethod: mat.recyclingMethod || '',
      safetyInstructions: mat.safetyInstructions || '',
      active: mat.active !== undefined ? mat.active : true,
    });
    setShowMaterialModal(true);
  };

  const filteredMaterials = materials.filter((m) => {
    const matchesSearch =
      !search ||
      m.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.code?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || m.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full space-y-6 pb-12">
      <AdminNav />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#202620] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#39FF14]"></span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#39FF14]">ADMIN CONSOLE</span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-mono font-bold tracking-tight text-[#F4F6F1]">
            CATALOG TAXONOMY MANAGEMENT
          </h1>
          <p className="text-xs text-[#A2AAA0] mt-1 font-sans">
            Administer e-waste categories, subcategory definitions, material classifications, and benchmark specs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAddCategoryModal(true)}
            className="btn-secondary px-3.5 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
          >
            <FolderTree className="w-3.5 h-3.5 text-[#39FF14]" />
            New Category
          </button>
          <button
            onClick={() => {
              setEditingMaterial(null);
              setMaterialForm({
                name: '',
                code: '',
                categoryId: categories[0]?.id || '',
                subcategory: '',
                description: '',
                unit: 'kg',
                basePricePerUnit: 0,
                acceptedCondition: 'ANY',
                hazardClassification: 'Low',
                recyclingMethod: '',
                safetyInstructions: '',
                active: true,
              });
              setShowMaterialModal(true);
            }}
            className="btn-primary px-3.5 py-2 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Material
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {actionMessage && (
        <div
          className={`flex items-center justify-between p-3.5 text-xs font-mono uppercase tracking-wider border ${
            actionMessage.type === 'success'
              ? 'bg-[#191D19] border-[#39FF14]/50 text-[#39FF14]'
              : 'bg-red-950/20 border-red-500/50 text-red-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button onClick={() => setActionMessage(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Categories Summary Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#39FF14]" />
            Material Streams ({categories.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.id || cat._id}
              className="p-4 bg-[#191D19] border border-[#202620] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-[#111311] border border-[#202620] text-[#39FF14] uppercase">
                    {cat.id}
                  </span>
                  <span className="text-[10px] font-mono text-[#737C73]">
                    {cat.subcategories?.length || 0} Subcategories
                  </span>
                </div>
                <h3 className="text-sm font-bold font-mono text-[#F4F6F1]">{cat.name}</h3>
                <p className="text-xs text-[#A2AAA0] mt-1 line-clamp-2">
                  {cat.description || 'E-waste categorization stream'}
                </p>

                {cat.subcategories && cat.subcategories.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {cat.subcategories.slice(0, 4).map((sub: any) => (
                      <span
                        key={sub.id || sub.name}
                        className="text-[10px] font-mono px-2 py-0.5 bg-[#111311] text-[#A2AAA0] border border-[#202620]"
                      >
                        {sub.name}
                      </span>
                    ))}
                    {cat.subcategories.length > 4 && (
                      <span className="text-[10px] font-mono text-[#737C73] self-center">
                        +{cat.subcategories.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 mt-3 border-t border-[#202620] flex items-center justify-between">
                <button
                  onClick={() => {
                    setShowAddSubcategoryModal(cat.id);
                    setSubcategoryForm({ id: '', name: '', description: '' });
                  }}
                  className="text-xs font-mono uppercase text-[#39FF14] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Subcategory
                </button>
                <button
                  onClick={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
                  className={`text-xs px-2.5 py-1 font-mono uppercase tracking-wider border transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-[#39FF14] text-[#111311] font-bold border-[#39FF14]'
                      : 'bg-[#111311] text-[#A2AAA0] hover:text-[#F4F6F1] border-[#202620]'
                  }`}
                >
                  {selectedCategory === cat.id ? 'Filtered' : 'Filter'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Materials Table Section */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#202620] pb-3">
          <div className="flex items-center gap-3">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#F4F6F1] font-bold flex items-center gap-2">
              <Package className="w-4 h-4 text-[#39FF14]" />
              Material Registry ({filteredMaterials.length})
            </h2>
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory('')}
                className="text-xs font-mono text-[#39FF14] hover:underline"
              >
                Clear filter [{selectedCategory}]
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#737C73]" />
              <input
                type="text"
                placeholder="Search material or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 pr-4 py-1.5 text-xs font-mono w-64"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card overflow-x-auto bg-[#191D19] border border-[#202620]">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-[#111311] text-[#737C73] uppercase font-mono text-[10px] border-b border-[#202620]">
              <tr>
                <th className="px-5 py-3">Material</th>
                <th className="px-5 py-3">Code / Category</th>
                <th className="px-5 py-3">Base Benchmark</th>
                <th className="px-5 py-3">Hazard Level</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#202620]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                    <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-[#39FF14]" />
                    Loading materials catalog...
                  </td>
                </tr>
              ) : filteredMaterials.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-xs font-mono text-[#737C73]">
                    No materials found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredMaterials.map((mat) => (
                  <tr key={mat._id || mat.id} className="hover:bg-[#202620]/40 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#F4F6F1] font-mono text-xs">{mat.name}</div>
                      <div className="text-[11px] text-[#A2AAA0] line-clamp-1">{mat.description}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-mono text-[11px] text-[#39FF14]">{mat.code}</div>
                      <div className="text-[11px] text-[#737C73] font-mono">
                        {mat.categoryId} {mat.subcategory ? `• ${mat.subcategory}` : ''}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-mono font-bold text-[#F4F6F1]">
                        ₹{mat.basePricePerUnit || 0} / {mat.unit || 'kg'}
                      </div>
                      <div className="text-[10px] text-[#737C73] font-mono">
                        Condition: {mat.acceptedCondition || 'ANY'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                          mat.hazardClassification === 'High' || mat.hazardClassification === 'CRITICAL'
                            ? 'border-red-500/40 text-red-400 bg-red-950/20'
                            : mat.hazardClassification === 'Medium' || mat.hazardClassification === 'HIGH'
                            ? 'border-yellow-500/40 text-yellow-400 bg-yellow-950/20'
                            : 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                        }`}
                      >
                        {mat.hazardClassification || 'Low'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-mono uppercase border ${
                          mat.active !== false
                            ? 'border-[#39FF14]/40 text-[#39FF14] bg-[#202620]'
                            : 'border-red-500/40 text-red-400 bg-red-950/20'
                        }`}
                      >
                        {mat.active !== false ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditMaterial(mat)}
                          className="btn-secondary p-1.5 text-xs"
                          title="Edit Material"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteMaterial(mat._id || mat.id, mat.name)}
                          className="p-1.5 border border-red-500/40 text-red-400 hover:bg-red-950/30 text-xs transition-colors"
                          title="Deactivate Material"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Category */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card w-full max-w-md bg-[#191D19] border border-[#202620] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#F4F6F1]">Create New Category</h3>
              <button
                onClick={() => setShowAddCategoryModal(false)}
                className="text-[#737C73] hover:text-[#F4F6F1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Category ID (Slug)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., solar-panels"
                  value={categoryForm.id}
                  onChange={(e) => setCategoryForm({ ...categoryForm, id: e.target.value })}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Solar & Photovoltaic Panels"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Description</label>
                <textarea
                  placeholder="Brief description of the stream"
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="input-field w-full px-3 py-2 text-xs font-sans h-20 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#202620]">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  {submitting ? 'Creating...' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Subcategory */}
      {showAddSubcategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
          <div className="card w-full max-w-md bg-[#191D19] border border-[#202620] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#F4F6F1]">
                Add Subcategory to {showAddSubcategoryModal}
              </h3>
              <button
                onClick={() => setShowAddSubcategoryModal(null)}
                className="text-[#737C73] hover:text-[#F4F6F1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSubcategory} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Subcategory ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., lithium-ion"
                  value={subcategoryForm.id}
                  onChange={(e) => setSubcategoryForm({ ...subcategoryForm, id: e.target.value })}
                  className="input-field w-full px-3 py-2 text-xs font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Subcategory Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Lithium-Ion Battery Packs"
                  value={subcategoryForm.name}
                  onChange={(e) => setSubcategoryForm({ ...subcategoryForm, name: e.target.value })}
                  className="input-field w-full px-3 py-2 text-xs font-sans"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Description</label>
                <textarea
                  placeholder="Optional details..."
                  value={subcategoryForm.description}
                  onChange={(e) =>
                    setSubcategoryForm({ ...subcategoryForm, description: e.target.value })
                  }
                  className="input-field w-full px-3 py-2 text-xs font-sans h-20 resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#202620]">
                <button
                  type="button"
                  onClick={() => setShowAddSubcategoryModal(null)}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  {submitting ? 'Adding...' : 'Add Subcategory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Material */}
      {showMaterialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 overflow-y-auto">
          <div className="card w-full max-w-2xl bg-[#191D19] border border-[#202620] p-6 space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-[#202620] pb-3">
              <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-[#F4F6F1]">
                {editingMaterial ? 'Edit Material Specification' : 'Register New Material'}
              </h3>
              <button
                onClick={() => {
                  setShowMaterialModal(false);
                  setEditingMaterial(null);
                }}
                className="text-[#737C73] hover:text-[#F4F6F1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMaterial} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Material Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Printed Circuit Board (Server Grade)"
                    value={materialForm.name}
                    onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Material Code</label>
                  <input
                    type="text"
                    placeholder="e.g. PCB-SRV-01"
                    value={materialForm.code}
                    onChange={(e) => setMaterialForm({ ...materialForm, code: e.target.value })}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Category *</label>
                  <select
                    required
                    value={materialForm.categoryId}
                    onChange={(e) => setMaterialForm({ ...materialForm, categoryId: e.target.value })}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Subcategory</label>
                  <input
                    type="text"
                    placeholder="e.g. Server Motherboards"
                    value={materialForm.subcategory}
                    onChange={(e) => setMaterialForm({ ...materialForm, subcategory: e.target.value })}
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Base Benchmark (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={materialForm.basePricePerUnit}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, basePricePerUnit: parseFloat(e.target.value) || 0 })
                    }
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Measurement Unit</label>
                  <select
                    value={materialForm.unit}
                    onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  >
                    <option value="kg">kg (Kilogram)</option>
                    <option value="unit">unit (Piece / Count)</option>
                    <option value="ton">ton (Metric Ton)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Hazard Level</label>
                  <select
                    value={materialForm.hazardClassification}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, hazardClassification: e.target.value })
                    }
                    className="input-field w-full px-3 py-2 text-xs font-mono"
                  >
                    <option value="Low">Low Hazard</option>
                    <option value="Medium">Medium Hazard</option>
                    <option value="High">High Hazard</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Description</label>
                <textarea
                  placeholder="Material specs, components, precious metal content..."
                  value={materialForm.description}
                  onChange={(e) => setMaterialForm({ ...materialForm, description: e.target.value })}
                  className="input-field w-full px-3 py-2 text-xs font-sans h-16 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Recycling Method</label>
                  <input
                    type="text"
                    placeholder="e.g. Hydrometallurgical extraction, Pyrolysis"
                    value={materialForm.recyclingMethod}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, recyclingMethod: e.target.value })
                    }
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase text-[#A2AAA0]">Safety Protocols</label>
                  <input
                    type="text"
                    placeholder="e.g. Wear anti-static ESD gloves, fireproof bin"
                    value={materialForm.safetyInstructions}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, safetyInstructions: e.target.value })
                    }
                    className="input-field w-full px-3 py-2 text-xs font-sans"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={materialForm.active}
                  onChange={(e) => setMaterialForm({ ...materialForm, active: e.target.checked })}
                  className="w-4 h-4 bg-[#111311] border border-[#202620] text-[#39FF14] focus:ring-0"
                />
                <label htmlFor="activeCheck" className="text-[#F4F6F1] font-mono text-xs cursor-pointer select-none">
                  Active in Marketplace & Valuation Engine
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#202620]">
                <button
                  type="button"
                  onClick={() => {
                    setShowMaterialModal(false);
                    setEditingMaterial(null);
                  }}
                  className="btn-secondary px-4 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary px-5 py-2 text-xs font-mono uppercase tracking-wider"
                >
                  {submitting ? 'Saving...' : editingMaterial ? 'Save Changes' : 'Create Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}