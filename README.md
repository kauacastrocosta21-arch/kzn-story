
KZN Story — Pacote pronto para rodar (local ou servidor)
-------------------------------------------------------

Conteúdo:
- public/index.html (frontend)
- public/styles.css
- public/app.js
- public/products.json (arquivo editável com produtos)
- public/admin.html (painel simples para gerenciar produtos)
- server.js (backend Node/Express para criar preferência do Mercado Pago e salvar products.json)
- package.json

Passos para rodar localmente (testes com Mercado Pago - modo Sandbox/Teste):
1. Instale Node.js (>= 14).
2. Copie este projeto para uma pasta e abra o terminal nela.
3. Entre na pasta e rode: npm install
4. Crie um arquivo .env na raiz com:
   MP_ACCESS_TOKEN=SEU_ACCESS_TOKEN_DE_TESTE_DO_MERCADOPAGO
   MP_PUBLIC_KEY=SUA_PUBLIC_KEY_DE_TESTE
   BACK_URL=http://localhost:3000
5. Rode: npm start
6. Abra no navegador: http://localhost:3000/index.html

Como funciona o pagamento (Mercado Pago):
- O frontend envia o carrinho para /create_preference.
- O backend cria uma 'preference' no Mercado Pago e retorna preference_id + public_key.
- O frontend usa o SDK do Mercado Pago para abrir o Checkout Pro (pix e cartão estarão disponíveis conforme sua conta).

Publicar online:
- Você pode hospedar o backend em Heroku, Render, Railway ou Vercel (com configuração de server).
- Em serviços estáticos (Netlify, GitHub Pages) será necessário usar um backend separado para criar preferences (recomendado Render ou Railway).

Observações importantes:
- Não coloque seu ACCESS_TOKEN no frontend. Use sempre o backend para criar preferences.
- Para receber Pix e cartões reais, configure sua conta Mercado Pago e substitua as chaves de teste pelas chaves de produção.
- Configure webhook (notification_url) nas preferências para receber confirmação de pagamento.

Se quiser, eu posso:
- Gerar o arquivo .zip pronto agora com tudo isso (e uma README completa).
- Ajudar a publicar em Render/Heroku passo a passo e configurar as chaves.
