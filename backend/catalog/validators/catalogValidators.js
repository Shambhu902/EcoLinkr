function validateMaterialInput(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      errors.push('Material name is required.');
    }
    if (!data.categoryId) {
      errors.push('categoryId is required.');
    }
    if (data.basePricePerUnit === undefined || Number(data.basePricePerUnit) < 0) {
      errors.push('A non-negative basePricePerUnit is required.');
    }
  }
  return { isValid: errors.length === 0, errors };
}

function validateCategoryInput(data) {
  const errors = [];
  if (!data.id || !data.id.trim()) {
    errors.push('Category id slug is required.');
  }
  if (!data.name || !data.name.trim()) {
    errors.push('Category name is required.');
  }
  return { isValid: errors.length === 0, errors };
}

function validateValuationInput(data) {
  const errors = [];
  if (!data.materialId && !data.materialCode) {
    errors.push('materialId or materialCode is required.');
  }
  return { isValid: errors.length === 0, errors };
}

module.exports = {
  validateMaterialInput,
  validateCategoryInput,
  validateValuationInput,
};
