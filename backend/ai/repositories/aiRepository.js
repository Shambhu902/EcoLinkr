const AiClassification = require('../models/AiClassification');
const AiRiskAssessment = require('../models/AiRiskAssessment');

class AiRepository {
  async saveClassification(data) {
    const record = new AiClassification(data);
    return record.save();
  }

  async saveRiskAssessment(data) {
    const record = new AiRiskAssessment(data);
    return record.save();
  }

  async findClassifications(filter = {}, limit = 50) {
    return AiClassification.find(filter).sort({ createdAt: -1 }).limit(limit);
  }

  async updateClassificationFeedback(id, { userConfirmed, userCorrectedCategory }) {
    return AiClassification.findByIdAndUpdate(
      id,
      { $set: { userConfirmed, userCorrectedCategory } },
      { returnDocument: 'after' }
    );
  }
}

module.exports = new AiRepository();
