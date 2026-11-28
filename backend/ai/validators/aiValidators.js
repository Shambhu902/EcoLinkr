function validateImageClassificationInput(data) {
  const errors = [];
  if (!data.imageUrl && !data.fileName && !data.hints) {
    errors.push('Either imageUrl, fileName, or hints must be provided for AI classification.');
  }
  return { isValid: errors.length === 0, errors };
}

function validateFairnessInput(data) {
  const errors = [];
  if (data.offeredAmount === undefined || Number(data.offeredAmount) <= 0) {
    errors.push('offeredAmount must be greater than 0.');
  }
  return { isValid: errors.length === 0, errors };
}

module.exports = {
  validateImageClassificationInput,
  validateFairnessInput,
};
