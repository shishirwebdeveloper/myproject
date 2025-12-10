const store = require('../store/inMemoryStore');
const { createSchema, updateSchema } = require('../validators/healthGoalValidator');

function validationErrorToResponse(err) {
  return { message: 'Validation error', details: err.details.map(d => d.message) };
}

module.exports = {
  create(req, res, next) {
    const { error, value } = createSchema.validate(req.body, { abortEarly: false });
    if (error) return res.status(400).json(validationErrorToResponse(error));

    try {
      const created = store.create(value);
      return res.status(201).json(created);
    } catch (err) { next(err); }
  },

  list(req, res, next) {
    try {
      const items = store.list();
      return res.json(items);
    } catch (err) { next(err); }
  },

  update(req, res, next) {
    const id = req.params.id;
    const { error, value } = updateSchema.validate(req.body, { abortEarly: false });
    if (error) return res.status(400).json(validationErrorToResponse(error));

    try {
      const existing = store.getById(id);
      if (!existing) return res.status(404).json({ message: 'Not found' });
      const updated = store.update(id, value);
      return res.json(updated);
    } catch (err) { next(err); }
  },

  remove(req, res, next) {
    const id = req.params.id;
    try {
      const ok = store.remove(id);
      if (!ok) return res.status(404).json({ message: 'Not found' });
      return res.status(204).send();
    } catch (err) { next(err); }
  }
};
