const Joi = require('joi');

const createSchema = Joi.object({
  title: Joi.string().min(3).max(150).required(),
  description: Joi.string().max(1000).optional().allow(''),
  targetDate: Joi.date().optional(),
  targetMetric: Joi.string().optional(),
  progress: Joi.number().min(0).max(100).optional()
});

const updateSchema = Joi.object({
  title: Joi.string().min(3).max(150).optional(),
  description: Joi.string().max(1000).optional().allow(''),
  targetDate: Joi.date().optional().allow(null),
  targetMetric: Joi.string().optional().allow(null),
  progress: Joi.number().min(0).max(100).optional()
});

module.exports = { createSchema, updateSchema };
