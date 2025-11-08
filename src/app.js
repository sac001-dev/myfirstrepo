const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const users = require('./routes/users');
const scratchcards = require('./routes/scratchcards');
const transactions = require('./routes/transactions');

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

// serve UI static files from /public at route /ui
app.use('/ui', express.static(path.join(__dirname, '..', 'public')));

// routes
app.use('/users', users);
app.use('/scratchcards', scratchcards);
app.use('/transactions', transactions);

app.get('/', (req,res)=> res.json({message: 'ScratchCard API running'}));

module.exports = app;
