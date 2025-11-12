// server.js - sample backend to create Mercado Pago preference and serve static files
// Install: npm init -y && npm i express body-parser node-fetch@2 dotenv mercadopago
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const mercadopago = require('mercadopago');
// Set access token in .env: MP_ACCESS_TOKEN=TEST-...
// and PUBLIC_KEY=TEST-PUBLIC-...
mercadopago.configure({ access_token: process.env.MP_ACCESS_TOKEN });

// Create preference endpoint
app.post('/create_preference', async (req, res) => {
  try {
    const items = req.body.items || [];
    const mpItems = items.map(i => ({
      title: i.title,
      quantity: i.qty,
      unit_price: Number(i.price)
    }));
    const preference = {
      items: mpItems,
      back_urls: {
        success: process.env.BACK_URL + '/success.html',
        failure: process.env.BACK_URL + '/failure.html',
        pending: process.env.BACK_URL + '/pending.html'
      },
      auto_return: 'approved',
      notification_url: process.env.BACK_URL + '/webhook' // for server-side notifications
    };
    const response = await mercadopago.preferences.create(preference);
    res.json({ preference_id: response.body.id, public_key: process.env.MP_PUBLIC_KEY });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Simple admin update endpoint to edit products.json
app.post('/admin_update', (req, res) => {
  const file = path.join(__dirname, 'public', 'products.json');
  const data = JSON.parse(fs.readFileSync(file));
  const body = req.body;
  if(body.op === 'add'){
    data.push(body.product);
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
    return res.json({ok:true});
  }
  if(body.op === 'remove'){
    const idx = data.findIndex(x=>x.id===body.id);
    if(idx>=0) data.splice(idx,1);
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
    return res.json({ok:true});
  }
  if(body.op === 'edit'){
    const p = data.find(x=>x.id===body.id);
    if(p){
      if(body.title) p.title = body.title;
      if(body.description) p.description = body.description;
      if(body.price) p.price = parseFloat(body.price);
      fs.writeFileSync(file, JSON.stringify(data, null, 2));
    }
    return res.json({ok:true});
  }
  res.json({ok:false});
});

// Serve files and run
const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Server running on port', PORT));
