const express = require('express');
const router = express.Router();

const {states,historical} = require('../config/geographies');

// GET all states
router.get('/', (req, res) => {
  res.json({ states });
});

// GET state details
router.get('/history', (req,res)=>res.json({geographies:historical,note:'Administrative dates are not statistical coverage; check original geography for transition years.'}));
router.get('/:stateId', (req, res) => {
  const state = states.find(s => String(s.id) === req.params.stateId || s.code === req.params.stateId.toUpperCase());
  if (!state) {
    return res.status(404).json({ error: 'State not found' });
  }
  res.json(state);
});

module.exports = router;