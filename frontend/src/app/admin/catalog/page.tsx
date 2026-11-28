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
    <div className="space-y-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">Catalog Management</h1>
          <p className="text-sm text-[#A1A1AA]">
            Administer e-waste categories, dynamic subcategories, material codes, and base specifications.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddCategoryModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A1A1E] text-white text-xs font-semibold hover:bg-[#27272A] transition-colors"
          >
            <FolderTree className="w-4 h-4 text-[#C6F432]" />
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
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6F432] text-[#0B0B0C] text-xs font-bold hover:bg-[#B5E328] transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Material
          </button>
        </div>
      </div>

      {/* Admin Navigation */}
      <AdminNav />

      {/* Notification Toast */}
      {actionMessage && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-xs font-medium ${
            actionMessage.type === 'success'
              ? 'bg-[#C6F432]/10 text-[#C6F432]'
              : 'bg-red-500/10 text-red-400'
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
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#C6F432]" />
            Material Categories ({categories.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id || cat._id}
              className="p-5 rounded-2xl bg-[#121214] flex flex-col justify-between hover:bg-[#161619] transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-[#1A1A1E] text-[#C6F432]">
                    {cat.id}
                  </span>
                  <span className="text-[10px] text-[#A1A1AA]">
                    {cat.subcategories?.length || 0} Subcategories
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{cat.name}</h3>
                <p className="text-xs text-[#A1A1AA] mt-1 line-clamp-2">
                  {cat.description || 'E-waste categorization stream'}
                </p>

                {cat.subcategories && cat.subcategories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {cat.subcategories.slice(0, 4).map((sub: any) => (
                      <span
                        key={sub.id || sub.name}
                        className="text-[10px] px-2 py-0.5 rounded bg-[#1A1A1E] text-[#E4E4E7]"
                      >
                        {sub.name}
                      </span>
                    ))}
                    {cat.subcategories.length > 4 && (
                      <span className="text-[10px] text-[#A1A1AA]">
                        +{cat.subcategories.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-[#1E1E22] flex items-center justify-between">
                <button
                  onClick={() => {
                    setShowAddSubcategoryModal(cat.id);
                    setSubcategoryForm({ id: '', name: '', description: '' });
                  }}
                  className="text-xs font-semibold text-[#C6F432] hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" /> Add Subcategory
                </button>
                <button
                  onClick={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
                  className={`text-xs px-2.5 py-1 rounded-lg ${
                    selectedCategory === cat.id
                      ? 'bg-[#C6F432] text-[#0B0B0C] font-bold'
                      : 'bg-[#1A1A1E] text-[#A1A1AA] hover:text-white'
                  }`}
                >
                  {selectedCategory === cat.id ? 'Filtered' : 'Filter Materials'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Materials Table Section */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-[#C6F432]" />
              Material Registry ({filteredMaterials.length})
            </h2>
            {selectedCategory && (
              <button
                onClick={() => setSelectedCategory('')}
                className="text-xs text-[#A1A1AA] hover:text-white underline"
              >
                Clear category filter
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search material or code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl bg-[#121214] text-white text-xs w-64 focus:ring-1 focus:ring-[#C6F432]"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-[#121214] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1A1A1E] text-[#A1A1AA] uppercase font-mono">
                <tr>
                  <th className="px-6 py-4">Material</th>
                  <th className="px-6 py-4">Code / Category</th>
                  <th className="px-6 py-4">Base Rate</th>
                  <th className="px-6 py-4">Hazard & Safety</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1E]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[#A1A1AA]">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#C6F432]" />
                      Loading materials catalog...
                    </td>
                  </tr>
                ) : filteredMaterials.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-[#A1A1AA]">
                      No materials found matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredMaterials.map((mat) => (
                    <tr key={mat._id || mat.id} className="hover:bg-[#161619] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-white text-sm">{mat.name}</div>
                        <div className="text-[11px] text-[#A1A1AA] line-clamp-1">{mat.description}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-mono text-[11px] text-[#C6F432]">{mat.code}</div>
                        <div className="text-[11px] text-[#A1A1AA]">
                          {mat.categoryId} {mat.subcategory ? `• ${mat.subcategory}` : ''}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-mono font-bold text-white text-sm">
                          ₹{mat.basePricePerUnit || 0} / {mat.unit || 'kg'}
                        </div>
                        <div className="text-[10px] text-[#A1A1AA]">
                          Condition: {mat.acceptedCondition || 'ANY'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                            mat.hazardClassification === 'High'
                              ? 'bg-red-500/20 text-red-400'
                              : mat.hazardClassification === 'Medium'
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-emerald-500/20 text-emerald-400'
                          }`}
                        >
                          {mat.hazardClassification || 'Low'} Hazard
                        </span>
                        {mat.recyclingMethod && (
                          <div className="text-[10px] text-[#A1A1AA] mt-0.5 line-clamp-1">
                            {mat.recyclingMethod}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                            mat.active !== false
                              ? 'bg-[#C6F432]/10 text-[#C6F432]'
                              : 'bg-red-500/10 text-red-400'
                          }`}
                        >
                          {mat.active !== false ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditMaterial(mat)}
                            className="p-2 rounded-lg bg-[#1A1A1E] text-[#A1A1AA] hover:text-white hover:bg-[#27272A] transition-colors"
                            title="Edit Material"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(mat._id || mat.id, mat.name)}
                            className="p-2 rounded-lg bg-[#1A1A1E] text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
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
      </div>

      {/* Modal: Add Category */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121214] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Create New Category</h3>
              <button
                onClick={() => setShowAddCategoryModal(false)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#A1A1AA] mb-1">Category ID (Slug)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., solar-panels"
                  value={categoryForm.id}
                  onChange={(e) => setCategoryForm({ ...categoryForm, id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Solar & Photovoltaic Panels"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Description</label>
                <textarea
                  placeholder="Brief description of the stream"
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white h-20"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#1A1A1E] text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-bold hover:bg-[#B5E328]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#121214] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                Add Subcategory to {showAddSubcategoryModal}
              </h3>
              <button
                onClick={() => setShowAddSubcategoryModal(null)}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSubcategory} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#A1A1AA] mb-1">Subcategory ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., lithium-ion"
                  value={subcategoryForm.id}
                  onChange={(e) => setSubcategoryForm({ ...subcategoryForm, id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Subcategory Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Lithium-Ion Battery Packs"
                  value={subcategoryForm.name}
                  onChange={(e) => setSubcategoryForm({ ...subcategoryForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                />
              </div>
              <div>
                <label className="block text-[#A1A1AA] mb-1">Description</label>
                <textarea
                  placeholder="Optional details..."
                  value={subcategoryForm.description}
                  onChange={(e) =>
                    setSubcategoryForm({ ...subcategoryForm, description: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white h-20"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSubcategoryModal(null)}
                  className="px-4 py-2 rounded-xl bg-[#1A1A1E] text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-bold hover:bg-[#B5E328]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#121214] rounded-2xl p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editingMaterial ? 'Edit Material Specification' : 'Register New Material'}
              </h3>
              <button
                onClick={() => {
                  setShowMaterialModal(false);
                  setEditingMaterial(null);
                }}
                className="text-[#A1A1AA] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMaterial} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Material Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Printed Circuit Board (Server Grade)"
                    value={materialForm.name}
                    onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Material Code</label>
                  <input
                    type="text"
                    placeholder="e.g. PCB-SRV-01"
                    value={materialForm.code}
                    onChange={(e) => setMaterialForm({ ...materialForm, code: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Category *</label>
                  <select
                    required
                    value={materialForm.categoryId}
                    onChange={(e) => setMaterialForm({ ...materialForm, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Subcategory</label>
                  <input
                    type="text"
                    placeholder="e.g. Server Motherboards"
                    value={materialForm.subcategory}
                    onChange={(e) => setMaterialForm({ ...materialForm, subcategory: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Base Price Per Unit (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={materialForm.basePricePerUnit}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, basePricePerUnit: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Unit of Measurement</label>
                  <select
                    value={materialForm.unit}
                    onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  >
                    <option value="kg">kg (Kilogram)</option>
                    <option value="unit">unit (Piece / Count)</option>
                    <option value="ton">ton (Metric Ton)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Hazard Classification</label>
                  <select
                    value={materialForm.hazardClassification}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, hazardClassification: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  >
                    <option value="Low">Low Hazard</option>
                    <option value="Medium">Medium Hazard</option>
                    <option value="High">High Hazard</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#A1A1AA] mb-1">Description</label>
                <textarea
                  placeholder="Material specs, components, precious metal content..."
                  value={materialForm.description}
                  onChange={(e) => setMaterialForm({ ...materialForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white h-16"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Recycling Method</label>
                  <input
                    type="text"
                    placeholder="e.g. Hydrometallurgical extraction, Pyrolysis"
                    value={materialForm.recyclingMethod}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, recyclingMethod: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[#A1A1AA] mb-1">Safety Instructions</label>
                  <input
                    type="text"
                    placeholder="e.g. Wear anti-static ESD gloves, fireproof bin"
                    value={materialForm.safetyInstructions}
                    onChange={(e) =>
                      setMaterialForm({ ...materialForm, safetyInstructions: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#1A1A1E] text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={materialForm.active}
                  onChange={(e) => setMaterialForm({ ...materialForm, active: e.target.checked })}
                  className="rounded bg-[#1A1A1E] border-0 text-[#C6F432] focus:ring-0"
                />
                <label htmlFor="activeCheck" className="text-white cursor-pointer select-none">
                  Active in Marketplace & Valuation Engine
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-[#1E1E22]">
                <button
                  type="button"
                  onClick={() => {
                    setShowMaterialModal(false);
                    setEditingMaterial(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#1A1A1E] text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#C6F432] text-[#0B0B0C] font-bold hover:bg-[#B5E328]"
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
