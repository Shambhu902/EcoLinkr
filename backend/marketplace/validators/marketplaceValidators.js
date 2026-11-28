function validateListingInput(data) {
  const errors = [];
  if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
    errors.push('Listing title is required.');
  }
  if (!data.categoryId) {
    errors.push('Category selection is required.');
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
  return { isValid: errors.length === 0, errors };
}

module.exports = {
  validateListingInput,
  validateOfferInput,
};
