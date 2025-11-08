const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const ScratchCard = require('../models/ScratchCard');
const { v4: uuidv4 } = require('uuid');

// Add transaction
router.post('/', async (req,res)=>{
  try{
    const { userId, scratchCardId, transactionAmount } = req.body;
    if(!userId || !scratchCardId || transactionAmount === undefined) return res.status(400).json({error:'Missing fields'});
    const user = await User.findOne({ id: userId });
    if(!user || !user.isActive) return res.status(400).json({error:'Invalid or inactive userId'});
    const sc = await ScratchCard.findOne({ id: scratchCardId });
    if(!sc || !sc.isActive) return res.status(400).json({error:'Invalid scratchCardId'});
    if(sc.isScratched) return res.status(400).json({error:'Scratch card already used'});
    if(new Date(sc.expiryDate) < new Date()) return res.status(400).json({error:'Scratch card expired'});

    const tx = new Transaction({
      id: uuidv4(),
      dateOfTransaction: new Date(),
      transactionAmount,
      userId,
      scratchCardId
    });
    await tx.save();
    // mark scratchcard scratched
    sc.isScratched = true;
    await sc.save();
    res.status(201).json(tx);
  }catch(err){ console.error(err); res.status(500).json({error:'Server error'}); }
});

// Get transactions with filters
router.get('/', async (req,res)=>{
  try{
    const { dateOfTransaction, userId, transactionAmount } = req.query;
    const q = {};
    if(userId) q.userId = userId;
    if(transactionAmount) q.transactionAmount = Number(transactionAmount);
    if(dateOfTransaction){
      // match same day
      const d = new Date(dateOfTransaction);
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const end = new Date(start.getTime() + 24*60*60*1000);
      q.dateOfTransaction = { $gte: start, $lt: end };
    }
    const txs = await Transaction.find(q).lean();
    res.json(txs);
  }catch(err){ console.error(err); res.status(500).json({error:'Server error'}); }
});

module.exports = router;
