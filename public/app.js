// Frontend: loads products.json, manages cart, requests a checkout preference from backend
const apiBase = ''; // same origin - backend should be served from same host (or set full URL)

async function loadProducts(){
  const res = await fetch('/products.json');
  const products = await res.json();
  const container = document.getElementById('products');
  products.forEach(p => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <img src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p>${p.description}</p>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong>R$ ${p.price.toFixed(2)}</strong>
        <button class="btn" onclick="addToCart('${p.id}')">Adicionar</button>
      </div>
    `;
    container.appendChild(div);
  });
}

let cart = [];
function addToCart(id){
  fetch('/products.json').then(r=>r.json()).then(products=>{
    const p = products.find(x=>x.id===id);
    if(!p) return;
    const item = cart.find(x=>x.id===id);
    if(item) item.qty++;
    else cart.push({id:p.id,title:p.title,price:p.price,qty:1});
    updateCartUI();
  });
}

function updateCartUI(){
  document.getElementById('cartCount').innerText = cart.reduce((s,i)=>s+i.qty,0);
  const section = document.getElementById('checkoutSection');
  if(cart.length===0){ section.style.display='none'; return; }
  section.style.display='block';
  const items = document.getElementById('cartItems');
  items.innerHTML = '';
  cart.forEach(it=>{
    const el = document.createElement('div');
    el.style.display='flex';
    el.style.justifyContent='space-between';
    el.style.marginBottom='8px';
    el.innerHTML = `<div>${it.title} x ${it.qty}</div><div>R$ ${(it.price*it.qty).toFixed(2)}</div>`;
    items.appendChild(el);
  });
}

document.getElementById('checkoutBtn').addEventListener('click', async ()=>{
  // Send cart to backend to create Mercado Pago preference
  const res = await fetch('/create_preference', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({items: cart})
  });
  const data = await res.json();
  if(data.error){ alert('Erro: '+data.error); return; }
  // Initialize Mercado Pago checkout (Checkout Pro)
  const mp = new MercadoPago(data.public_key, {locale: 'pt-BR'});
  mp.checkout({ preference: { id: data.preference_id } });
});

// load on start
loadProducts();
