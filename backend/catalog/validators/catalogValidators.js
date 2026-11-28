function validateMaterialInput(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate) {
    if (!data.name || typeof data.name !== 'string' || !data.name.trim()) {
      errors.push('Material name is required.');
    }
    if (!data.categoryId) {
      errors.push('categoryId is required.');
    }
    if (data.basePricePerUnit === undefined || !(Number(data.basePricePerUnit) >= 0)) {
      errors.push('A non-negative basePricePerUnit is required.');
    }
  } else if (data.basePricePerUnit !== undefined && !(Number(data.basePricePerUnit) >= 0)) {
    errors.push('basePricePerUnit must be a non-negative number.');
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
  if (data.materialId && !/^[0-9a-fA-F]{24}$/.test(String(data.materialId))) {
    errors.push('materialId is not a valid id.');
  }
  if (data.weight !== undefined && !(Number(data.weight) > 0)) {
    errors.push('weight must be greater than 0.');
  }
  if (data.quantity !== undefined && !(Number(data.quantity) >= 1)) {
    errors.push('quantity must be at least 1.');
  }
  const CONDITIONS = ['brandNew', 'working', 'minorFlaws', 'broken', 'scrapOnly'];
  if (data.condition !== undefined && !CONDITIONS.includes(data.condition)) {
    errors.push(`condition must be one of: ${CONDITIONS.join(', ')}.`);
  }
  return { isValid: errors.length === 0, errors };
}

module.exports = {
  validateMaterialInput,
  validateCategoryInput,
  validateValuationInput,
};
