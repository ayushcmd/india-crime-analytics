const express = require('express');
const router = express.Router();
const Crime = require('../models/Crime');
const { validateCrimeFilters } = require('../middleware/publicApi');
router.use(validateCrimeFilters);
const {analyticsCache}=require('../middleware/analyticsCache');
router.use(analyticsCache());
const {comparisonPipeline}=require('../config/comparisonRate');

// GET dashboard statistics
router.get('/dashboard', async (req, res) => {
  try {
    const { year, state, category } = req.query;
    let filter = {};
    
    if (year) filter.year = parseInt(year);
    if (state && state !== 'all') filter.state = state;
    
    if (category && category !== 'all') filter.category = category;

    // One bounded database operation; keep the original response shape.
    const [result]=await Crime.aggregate([
      {$match:filter},
      {$facet:{
        total:[{$group:{_id:null,total:{$sum:'$count'}}}],
        category:[{$group:{_id:'$category',total:{$sum:'$count'}}},{$sort:{total:-1,_id:1}},{$limit:1}],
        state:[{$group:{_id:'$state',total:{$sum:'$count'}}},{$sort:{total:-1,_id:1}},{$limit:1}]
      }}
    ]).option({maxTimeMS:5000});
    const totalCrimes=result?.total||[],topCategory=result?.category||[],topState=result?.state||[];
    
    res.json({
      totalCrimes: totalCrimes[0]?.total || 0,
      topCategory: topCategory[0]?._id || 'N/A',
      topState: topState[0]?._id || 'N/A'
    });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET crime trends over years
router.get('/trends', async (req, res) => {
  try {
    const { state, category } = req.query;
    let filter = {};
    
    if (state && state !== 'all') filter.state = state;
    if (category && category !== 'all') filter.category = category;
    
    const trends = await Crime.aggregate([
      { $match: filter },
      { $group: {
        _id: { year: '$year', category: '$category' },
        total: { $sum: '$count' }
      }},
      { $sort: { '_id.year': 1, '_id.category': 1 } }
    ]).option({maxTimeMS:5000});
    
    res.json(trends);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET state-wise comparison
router.get('/comparison', async (req, res) => {
  try {
    const { year, state, category } = req.query;
    let filter = {};
    
    if (year) filter.year = parseInt(year);
    if (category && category !== 'all') filter.category = category;
    
    if (state && state !== 'all') filter.state = state;
    const comparison = await Crime.aggregate(comparisonPipeline(filter)).option({maxTimeMS:5000});
    
    res.json(comparison);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;