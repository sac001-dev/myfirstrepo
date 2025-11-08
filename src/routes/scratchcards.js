const express = require('express');
const router = express.Router();
const ScratchCard = require('../models/ScratchCard');
const { v4: uuidv4 } = require('uuid');

// Generate N scratch cards
router.post('/generate', async (req,res)=>{
  try{
    const n = parseInt(req.query.numberOfScratchCards || req.body.numberOfScratchCards || 0);
    if(!n || n <= 0) return res.status(400).json({error:'numberOfScratchCards must be > 0'});
    const unusedCount = await ScratchCard.countDocuments({ isActive:true, isScratched:false });
    if(unusedCount >= n){
      return res.json({ message: `${unusedCount} number of active scratch cards still exists in the DB. Did not create any new scratch cards` });
    }
    const cards = [];
    const expiry = new Date(Date.now() + 5*24*60*60*1000);
    for(let i=0;i<n;i++){
      cards.push({
        id: uuidv4(),
        discountAmount: Math.floor(Math.random()*1001),
        expiryDate: expiry,
        isScratched: false,
        isActive: true
      });
    }
    await ScratchCard.insertMany(cards);
    res.status(201).json({ created: cards.length, scratchcards: cards });
  }catch(err){ console.error(err); res.status(500).json({error:'Server error'}); }
});

// Get unused scratchcards
router.get('/unused', async (req,res)=>{
  try{
    const cards = await ScratchCard.find({ isActive:true, isScratched:false }).lean();
    res.json(cards);
  }catch(err){ res.status(500).json({error:'Server error'}); }
});

// Get scratchcard by id
router.get('/:id', async (req,res)=>{
  try{
    const sc = await ScratchCard.findOne({ id: req.params.id }).lean();
    if(!sc) return res.status(404).json({error:'Not found'});
    res.json(sc);
  }catch(err){ res.status(500).json({error:'Server error'}); }
});

module.exports = router;
