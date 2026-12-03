const express = require('express');
const router = express.Router();
const Crime = require('../models/Crime');
const { validateCrimeFilters } = require('../middleware/publicApi');
const mongoose = require('mongoose');
const {pagination,queryPage}=require('../config/pagination');
router.use((req,res,next)=>validateCrimeFilters(req,res,next,req.method==='GET'&&(req.path==='/'||req.path.startsWith('/state/'))?['page','limit']:[]));
function checkPage(req,res,next){try{pagination(req.query);next();}catch{return res.status(400).json({error:'Invalid page or limit (max limit 500, max offset 100000)'});}}

// GET all crimes with filters
router.get('/', checkPage, async (req, res) => {
  try {
    const { year, state, category } = req.query;
    
    let filter = {};
    if (year) filter.year = parseInt(year);
    if (state && state !== 'all') filter.state = state;
    if (category && category !== 'all') filter.category = category;
    
    const page=await queryPage(Crime,filter,req.query);
    // Legacy callers must not silently mistake the first page for all records.
    if(req.query.page===undefined&&req.query.limit===undefined&&page.hasMore)return res.status(409).json({error:'Pagination required',total:page.total,page:page.page,limit:page.limit});
    res.json(page);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET crime by ID
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.status(400).json({ error: 'Invalid record ID' });
    const crime = await Crime.findById(req.params.id);
    if (!crime) {
      return res.status(404).json({ error: 'Crime record not found' });
    }
    res.json(crime);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET crimes by state
router.get('/state/:stateName', checkPage, async (req, res) => {
  try {
    if (!req.params.stateName.trim() || req.params.stateName.length > 100) return res.status(400).json({ error: 'Invalid state' });
    const filter={state:req.params.stateName};
    if(req.query.state&&req.query.state!=='all'&&req.query.state!==filter.state)return res.status(400).json({error:'Conflicting state filter'});
    if(req.query.year)filter.year=Number(req.query.year);
    if(req.query.category&&req.query.category!=='all')filter.category=req.query.category;
    const page=await queryPage(Crime,filter,req.query);
    if(req.query.page===undefined&&req.query.limit===undefined&&page.hasMore)return res.status(409).json({error:'Pagination required',total:page.total,page:page.page,limit:page.limit});
    // Preserve the legacy array response for this path; metadata is in headers.
    res.set('X-Total-Count',String(page.total));
    res.set('X-Page',String(page.page));
    res.set('X-Page-Limit',String(page.limit));
    res.json(page.data);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET all unique states
router.get('/list/states', async (req, res) => {
  try {
    const states = await Crime.distinct('state');
    res.json({ states: states.sort() });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET all unique crime categories
router.get('/list/categories', async (req, res) => {
  try {
    const categories = await Crime.distinct('category');
    res.json({ categories: categories.sort() });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// The public API is read-only. Imports run through trusted CLI tooling.
router.post('/', (req, res) => {
  res.set('Allow', 'GET');
  res.status(405).json({ error: 'Public writes are disabled' });
});

module.exports = router;