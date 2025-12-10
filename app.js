const express = require('express');
const morgan = require('morgan');
const healthGoalsRouter = require('./src/routes/healthGoals');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();
app.use(morgan('dev'));
app.use(express.json());

app.use('/health-goals', healthGoalsRouter);

app.get('/', (req, res) => res.json({ message: 'MACH Health-Goal Service - up' }));

// central error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
