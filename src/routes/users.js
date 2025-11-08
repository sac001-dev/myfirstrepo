const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

// Create user
router.post('/', async (req,res)=>{
  try{
    const { userEmail, firstName, lastName, isActive=true } = req.body;
    if(!userEmail || !firstName || !lastName) return res.status(400).json({error: 'Missing fields'});
    // check unique email
    const exists = await User.findOne({ userEmail });
    if(exists) return res.status(400).json({error: 'Email already exists'});
    const user = new User({
      id: uuidv4(),
      userEmail, firstName, lastName, isActive
    });
    await user.save();
    res.status(201).json(user);
  }catch(err){
    console.error(err);
    res.status(500).json({error: 'Server error'});
  }
});

// Get all users
router.get('/', async (req,res)=>{
  try{
    const users = await User.find().lean();
    res.json(users);
  }catch(err){ res.status(500).json({error:'Server error'}); }
});

// Get user by id
router.get('/:id', async (req,res)=>{
  try{
    const u = await User.findOne({ id: req.params.id }).lean();
    if(!u) return res.status(404).json({error:'Not found'});
    res.json(u);
  }catch(err){ res.status(500).json({error:'Server error'}); }
});

// Update user
router.put('/:id', async (req,res)=>{
  try{
    const payload = req.body;
    if(payload.userEmail){
      // ensure unique
      const other = await User.findOne({ userEmail: payload.userEmail, id: { $ne: req.params.id }});
      if(other) return res.status(400).json({error: 'Email already exists'});
    }
    const updated = await User.findOneAndUpdate({ id: req.params.id }, payload, { new:true }).lean();
    if(!updated) return res.status(404).json({error:'Not found'});
    res.json(updated);
  }catch(err){ res.status(500).json({error:'Server error'}); }
});

// Delete user
router.delete('/:id', async (req,res)=>{
  try{
    const d = await User.findOneAndDelete({ id: req.params.id }).lean();
    if(!d) return res.status(404).json({error:'Not found'});
    res.status(204).send();
  }catch(err){ res.status(500).json({error:'Server error'}); }
});

module.exports = router;
