const CONDITIONS = ['brandNew', 'working', 'minorFlaws', 'broken', 'scrapOnly'];

function validateListingInput(data) {
  const errors = [];
  if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
    errors.push('Listing title is required.');
  }
  if (data.title && String(data.title).length > 200) {
    errors.push('Listing title must be 200 characters or fewer.');
  }
  if (!data.categoryId) {
    errors.push('Category selection is required.');
  }
  if (data.weight !== undefined && !(Number(data.weight) > 0)) {
    errors.push('Weight must be greater than 0.');
  }
  if (data.quantity !== undefined && !(Number.isInteger(Number(data.quantity)) && Number(data.quantity) >= 1)) {
    errors.push('Quantity must be a whole number of at least 1.');
  }
  if (data.estimatedValue !== undefined && !(Number(data.estimatedValue) >= 0)) {
    errors.push('Estimated value cannot be negative.');
  }
  if (data.unit !== undefined && !['KG', 'UNIT'].includes(data.unit)) {
    errors.push('Unit must be KG or UNIT.');
  }
  if (data.condition !== undefined && !CONDITIONS.includes(data.condition)) {
    errors.push(`Condition must be one of: ${CONDITIONS.join(', ')}.`);
  }
  return { isValid: errors.length === 0, errors };
}

function validateOfferInput(data) {
  const errors = [];
  if (!data.listingId) {
    errors.push('listingId is required.');
  }
  if (!data.recyclerId) {
    errors.push('recyclerId is required.');
  }
  if (data.offeredPricePerUnit === undefined || Number(data.offeredPricePerUnit) <= 0) {
    errors.push('Valid offeredPricePerUnit greater than 0 is required.');
  }
  if (data.totalOfferedAmount === undefined || Number(data.totalOfferedAmount) <= 0) {
    errors.push('Valid totalOfferedAmount greater than 0 is required.');
  }
  if (data.message && String(data.message).length > 1000) {
    errors.push('Offer message must be 1000 characters or fewer.');
  }
  return { isValid: errors.length === 0, errors };
}

module.exports = {
  CONDITIONS,
  validateListingInput,
  validateOfferInput,
};
