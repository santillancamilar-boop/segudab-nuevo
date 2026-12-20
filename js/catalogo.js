/* SEGUDAB — funciones de la página: Catálogo de productos (productos.html) */

const CART_KEY = 'segudab_cart';
let cart = [];
let currentProduct = null;


let visibleProductCards = [];
let currentProductIndex = -1;
let searchTerm = '';

let currentGallery = [];
let galleryIndex = 0;

function loadCart() {
  const stored = localStorage.getItem(CART_KEY);
  if (!stored) return;
  try {
    const parsed = JSON.parse(stored);
    if (Array.isArray(parsed)) cart = parsed;
  } catch (e) {
    console.error('Error leyendo carrito de localStorage', e);
  }
}

function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
function formatPrice(value) { return Number(value).toLocaleString('es-AR'); }

function renderCart() {
  const cartItemsContainer = document.getElementById('cart-items');
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');

  cartItemsContainer.innerHTML = '';

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<div class="cart-empty">Todavía no agregaste productos.</div>';
    cartCount.textContent = '0';
    cartTotal.textContent = '$0';
    return;
  }

  let total = 0;
  let count = 0;

  cart.forEach(item => {
    total += item.price * item.qty;
    count += item.qty;

    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <div class="cart-item-main">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-subtotal">$${formatPrice(item.price * item.qty)}</span>
      </div>
      <div class="cart-item-meta">
        Variante: ${item.size || 'A coordinar'}
      </div>
      <div class="cart-item-actions">
        <button class="qty-btn" data-action="decrease" data-name="${item.name}" data-size="${item.size}">−</button>
        <span class="cart-item-qty">${item.qty}</span>
        <button class="qty-btn" data-action="increase" data-name="${item.name}" data-size="${item.size}">+</button>
        <button class="remove-btn" data-action="remove" data-name="${item.name}" data-size="${item.size}">✕</button>
      </div>
    `;
    cartItemsContainer.appendChild(div);
  });

  cartCount.textContent = count;
  cartTotal.textContent = '$' + formatPrice(total);
}

function addToCart(name, price, size = 'A coordinar', qty = 1) {
  const existing = cart.find(p => p.name === name && p.size === size);
  if (existing) existing.qty += qty;
  else cart.push({ name, price: Number(price), qty: qty, size });
  saveCart();
  renderCart();
}

function updateItemQty(name, size, delta) {
  const item = cart.find(p => p.name === name && p.size === size);
  if (!item) return;
  item.qty += delta;
  if (item.qty < 1) item.qty = 1;
  saveCart();
  renderCart();
}

function removeFromCart(name, size) {
  const index = cart.findIndex(p => p.name === name && p.size === size);
  if (index !== -1) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
  }
}

const sizeOptionsByCategory = {
  botas: ['38','39','40','41','42','43','44','45'],
  correajes: ['S','M','L','XL'],
  accesorios: ['Único'],
  indumentaria: ['S','M','L','XL','XXL'],
  zapatos: ['38','39','40','41','42','43','44','45'],
  borcegos: ['38','39','40','41','42','43','44','45'],
  botines: ['38','39','40','41','42','43','44','45'],
};

function updateGalleryArrows() {
  const prev = document.getElementById('gallery-prev-btn');
  const next = document.getElementById('gallery-next-btn');
  const show = currentGallery && currentGallery.length > 1;

  if (prev) prev.style.display = show ? 'flex' : 'none';
  if (next) next.style.display = show ? 'flex' : 'none';
}

function setGalleryIndex(idx) {
  const detailImage = document.getElementById('detail-image');
  if (!currentGallery || !currentGallery.length) return;

  galleryIndex = (idx + currentGallery.length) % currentGallery.length;
  const url = currentGallery[galleryIndex];

  if (detailImage && url) {
    detailImage.style.backgroundImage = `url('${url}')`;
    if (currentProduct) currentProduct.imageUrl = url;
  }
}

function showNextGallery() { setGalleryIndex(galleryIndex + 1); }
function showPrevGallery() { setGalleryIndex(galleryIndex - 1); }

function openProductDetail(card) {
  const overlay = document.getElementById('product-detail-overlay');
  const nameEl = card.querySelector('.product-name');
  const descEl = card.querySelector('.product-desc');
  const tagEl  = card.querySelector('.product-tag');
  const imgEl  = card.querySelector('.product-image');

  const name = nameEl ? nameEl.textContent.trim() : '';
  const desc = descEl ? descEl.textContent.trim() : '';
  const tag  = tagEl ? tagEl.textContent.trim() : '';
  const cat  = card.dataset.category || '';
  const basePrice = Number(card.dataset.price || 0);
  const article = card.dataset.article || '';
  const stockTextFromCard = card.dataset.stock;

  let bg = imgEl ? imgEl.style.backgroundImage : '';
  let imageUrl = '';
  if (bg && bg.startsWith('url')) {
    imageUrl = bg.slice(4, -1).replace(/["']/g, '');
  }

  const modelOptionsRaw = card.dataset.modelOptions;
  const modelImagesRaw  = card.dataset.modelImages;
  const modelPricesRaw  = card.dataset.modelPrices;
  const modelColorsRaw  = card.dataset.modelColors;

  const modelOptions = modelOptionsRaw ? modelOptionsRaw.split('|').map(s => s.trim()).filter(Boolean) : null;
  const modelImages  = modelImagesRaw  ? modelImagesRaw.split('|').map(s => s.trim()).filter(Boolean) : null;
  const modelPrices  = modelPricesRaw  ? modelPricesRaw.split('|').map(s => Number(String(s).trim() || 0)) : null;
  const modelColors  = modelColorsRaw  ? modelColorsRaw.split('|').map(s => s.trim()) : null;

  const colorOptionsRaw = card.dataset.colorOptions;
  const colorOptions = colorOptionsRaw ? colorOptionsRaw.split('|').map(s => s.trim()).filter(Boolean) : null;

  function readColorBundle(colorName) {
    const key = (colorName || '').toLowerCase();
    const modelsRaw = card.dataset['colorModels' + key.charAt(0).toUpperCase() + key.slice(1)] || card.getAttribute('data-color-models-' + key);
    const pricesRaw = card.dataset['colorPrices' + key.charAt(0).toUpperCase() + key.slice(1)] || card.getAttribute('data-color-prices-' + key);
    const imagesRaw = card.dataset['colorImages' + key.charAt(0).toUpperCase() + key.slice(1)] || card.getAttribute('data-color-images-' + key);

    const models = modelsRaw ? String(modelsRaw).split('|').map(s => s.trim()).filter(Boolean) : [];
    const prices = pricesRaw ? String(pricesRaw).split('|').map(s => Number(String(s).trim() || 0)) : [];
    const images = imagesRaw ? String(imagesRaw).split('|').map(s => s.trim()).filter(Boolean) : [];
    return { models, prices, images };
  }

  currentProduct = {
    name,
    price: basePrice,
    category: cat,
    imageUrl,
    tag,
    desc,
    article,
    modelOptions,
    modelImages,
    modelPrices,
    modelColors,
    colorOptions,
    readColorBundle
  };

  if (!visibleProductCards.length) buildVisibleProductCards();
  currentProductIndex = visibleProductCards.indexOf(card);
  if (currentProductIndex === -1) {
    buildVisibleProductCards();
    currentProductIndex = visibleProductCards.indexOf(card);
  }

  const detailImage   = document.getElementById('detail-image');
  const detailTag     = document.getElementById('detail-tag');
  const detailName    = document.getElementById('detail-name');
  const detailDesc    = document.getElementById('detail-desc');
  const detailPrice   = document.getElementById('detail-price');
  const detailSize    = document.getElementById('detail-size');
  const detailQty     = document.getElementById('detail-qty');
  const detailArticle = document.getElementById('detail-article');
  const detailStock   = document.getElementById('detail-stock');
  const sizeLabelEl   = document.getElementById('detail-size-label');

  const colorWrap   = document.getElementById('detail-color-wrap');
  const colorSelect = document.getElementById('detail-color');

  const talleWrap   = document.getElementById('detail-talle-wrap');
  const talleSelect = document.getElementById('detail-talle');

  if (colorWrap) colorWrap.style.display = 'none';
  if (colorSelect) colorSelect.innerHTML = '';

  if (talleWrap) talleWrap.style.display = 'none';
  if (talleSelect) talleSelect.innerHTML = '';

  detailSize.innerHTML = '';

  currentGallery = imageUrl ? [imageUrl] : [];
  detailImage.style.backgroundImage = imageUrl ? `url('${imageUrl}')` : 'none';
  updateGalleryArrows();

  if (imgEl && imgEl.classList.contains('product-image-contain')) {
    detailImage.classList.add('detail-image-contain');
  } else {
    detailImage.classList.remove('detail-image-contain');
  }

  detailTag.textContent = tag;
  detailName.textContent = name;
  detailDesc.textContent = desc;


const relatedWrap = document.getElementById('detail-related-actions');
if (relatedWrap) {
  relatedWrap.innerHTML = '';

  if (article === 'ART-BOR-APOLO') {
const btnEco = document.createElement('button');
btnEco.type = 'button';
btnEco.textContent = '♻️ Ver versión ecológica';
btnEco.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const target = document.querySelector('.product-card[data-article="ART-BOR-APOLO-ECO"]');
  if (target) openProductDetail(target);
});
relatedWrap.appendChild(btnEco);
  }

  if (article === 'ART-BOR-APOLO-ECO') {
const btnOrig = document.createElement('button');
btnOrig.type = 'button';
btnOrig.textContent = 'Ver versión estándar';
btnOrig.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const target = document.querySelector('.product-card[data-article="ART-BOR-APOLO"]');
  if (target) openProductDetail(target);
});
relatedWrap.appendChild(btnOrig);
  }
}

  
  if (detailStock) {
    detailStock.textContent = stockTextFromCard
      ? stockTextFromCard
      : 'Stock a confirmar según talle y cantidad.';
  }

  if (detailArticle) {
    if (article) {
      // El código queda solo para uso interno; no se muestra al cliente
      detailArticle.textContent = '';
      detailArticle.style.display = 'none';
    } else {
      detailArticle.style.display = 'none';
    }
  }

  function setDetailPrice(p) {
    const n = Number(p || 0);
    currentProduct.price = n;
    detailPrice.textContent = n > 0 ? ('$' + formatPrice(n)) : 'Consultar';
  }

  function setDetailImage(url) {
    if (!url) return;
    detailImage.style.backgroundImage = `url('${url}')`;
    currentProduct.imageUrl = url;
  }

  function fillTallesIfAny() {
    if (!talleWrap || !talleSelect) return;

    const customSizes = card.dataset.sizeOptions;
    if (!customSizes) {
      talleWrap.style.display = 'none';
      talleSelect.innerHTML = '';
      return;
    }

    
    const talles = customSizes.split(',').map(s => s.trim()).filter(Boolean);
    if (!talles.length) {
      talleWrap.style.display = 'none';
      talleSelect.innerHTML = '';
      return;
    }

    talleWrap.style.display = 'flex';
    talleWrap.style.flexDirection = 'column';
    talleSelect.innerHTML = '';

    talles.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      talleSelect.appendChild(opt);
    });

    talleSelect.selectedIndex = 0;
  }

  if (colorSelect) colorSelect.onchange = null;
  detailSize.onchange = null;

  if (Array.isArray(currentProduct.colorOptions) && currentProduct.colorOptions.length) {
    if (sizeLabelEl) sizeLabelEl.textContent = 'Modelo';
    fillTallesIfAny();

    if (colorWrap) {
      colorWrap.style.display = 'flex';
      colorWrap.style.flexDirection = 'column';
    }

    colorSelect.innerHTML = '';
    currentProduct.colorOptions.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      colorSelect.appendChild(opt);
    });

    function applySelectedModelFromSize() {
      const opt = detailSize.options[detailSize.selectedIndex];
      if (!opt) return;

      const img = opt.dataset.img || '';
      const prc = opt.dataset.price ? Number(opt.dataset.price) : 0;

      currentGallery = img ? [img] : [];
      galleryIndex = 0;
      if (currentGallery[0]) setDetailImage(currentGallery[0]);
      updateGalleryArrows();

      setDetailPrice(prc);
    }

    function fillModelsForColor(colorName) {
      const bundle = currentProduct.readColorBundle(colorName);

      detailSize.innerHTML = '';
      bundle.models.forEach((m, idx) => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        opt.dataset.price = String(bundle.prices[idx] ?? 0);
        opt.dataset.img = bundle.images[idx] ?? '';
        detailSize.appendChild(opt);
      });

      if (!detailSize.options.length) {
        currentGallery = currentProduct.imageUrl ? [currentProduct.imageUrl] : [];
        galleryIndex = 0;
        if (currentGallery[0]) setDetailImage(currentGallery[0]);
        updateGalleryArrows();
        setDetailPrice(currentProduct.price);
        return;
      }

      detailSize.selectedIndex = 0;
      applySelectedModelFromSize();
    }

    fillModelsForColor(colorSelect.value);

    colorSelect.onchange = () => fillModelsForColor(colorSelect.value);
    detailSize.onchange  = () => applySelectedModelFromSize();
  }
  else if (Array.isArray(currentProduct.modelOptions) && currentProduct.modelOptions.length) {
    if (sizeLabelEl) sizeLabelEl.textContent = 'Modelo';
    fillTallesIfAny();

    currentProduct.modelOptions.forEach((m, idx) => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;

      const prc = currentProduct.modelPrices && currentProduct.modelPrices[idx] != null
        ? Number(currentProduct.modelPrices[idx] || 0)
        : currentProduct.price;

      const img = currentProduct.modelImages && currentProduct.modelImages[idx]
        ? currentProduct.modelImages[idx]
        : currentProduct.imageUrl;

      opt.dataset.price = String(prc);
      opt.dataset.img = img || '';
      detailSize.appendChild(opt);
    });

    function setColorsForModel(modelIndex) {
      if (!colorWrap || !colorSelect) return;

      const colorsStr = currentProduct.modelColors && currentProduct.modelColors[modelIndex]
        ? currentProduct.modelColors[modelIndex]
        : '';

      const colors = String(colorsStr).split(',').map(c => c.trim()).filter(Boolean);

      if (colors.length <= 1) {
        colorWrap.style.display = 'none';
        colorSelect.innerHTML = '';
        if (colors[0]) {
          const o = document.createElement('option');
          o.value = colors[0];
          o.textContent = colors[0];
          colorSelect.appendChild(o);
        }
        return;
      }

      colorWrap.style.display = 'flex';
      colorWrap.style.flexDirection = 'column';
      colorSelect.innerHTML = '';
      colors.forEach(c => {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = c;
        colorSelect.appendChild(o);
      });
    }

    function applySelectedModel() {
      const opt = detailSize.options[detailSize.selectedIndex];
      if (!opt) return;

      const img = opt.dataset.img || '';
      const prc = opt.dataset.price ? Number(opt.dataset.price) : 0;
      const model = (opt.value || '').trim().toLowerCase();

      if (model === 'arena' && card.dataset.galleryArena) {
        currentGallery = card.dataset.galleryArena.split('|').map(s => s.trim()).filter(Boolean);
      } else if (card.dataset.galleryDefault) {
        currentGallery = card.dataset.galleryDefault.split('|').map(s => s.trim()).filter(Boolean);
      } else {
        currentGallery = img ? [img] : [];
      }
      galleryIndex = 0;

      if (currentGallery[0]) setDetailImage(currentGallery[0]);
      updateGalleryArrows();

      setDetailPrice(prc);
      setColorsForModel(detailSize.selectedIndex);
    }

    // Foto según el color dentro de cada modelo (data-model-color-images="|Negro=url,Verde=url")
    const colorImgMaps = (card.dataset.modelColorImages || '').split('|').map(part => {
      const mapa = {};
      part.split(',').forEach(par => {
        const i = par.indexOf('=');
        if (i > 0) mapa[par.slice(0, i).trim().toLowerCase()] = par.slice(i + 1).trim();
      });
      return mapa;
    });
    function applyColorImage() {
      if (!colorSelect) return;
      const mapa = colorImgMaps[detailSize.selectedIndex];
      const url = mapa && mapa[(colorSelect.value || '').toLowerCase()];
      if (url) { currentGallery = [url]; galleryIndex = 0; setDetailImage(url); updateGalleryArrows(); }
    }

    applySelectedModel();
    applyColorImage();
    detailSize.onchange = () => { applySelectedModel(); applyColorImage(); };
    if (colorSelect && card.dataset.modelColorImages) colorSelect.onchange = applyColorImage;
  }
  else {
    if (sizeLabelEl) sizeLabelEl.textContent = 'Talle';
    if (talleWrap) talleWrap.style.display = 'none';
    if (talleSelect) talleSelect.innerHTML = '';

    const customSizes = card.dataset.sizeOptions;
    const options = customSizes
      ? customSizes.split(',').map(s => s.trim()).filter(Boolean)
      : (sizeOptionsByCategory[cat] || ['A coordinar']);

    options.forEach(talle => {
      const opt = document.createElement('option');
      opt.value = talle;
      opt.textContent = talle;
      detailSize.appendChild(opt);
    });

    currentGallery = imageUrl ? [imageUrl] : [];
    galleryIndex = 0;

    if (currentGallery[0]) setDetailImage(currentGallery[0]);
    updateGalleryArrows();

    setDetailPrice(currentProduct.price);
  }

  detailQty.value = 1;
  overlay.style.display = 'flex';
}

function closeProductDetail() {
  const overlay = document.getElementById('product-detail-overlay');
  overlay.style.display = 'none';
  currentProduct = null;
  currentProductIndex = -1;
  currentGallery = [];
  galleryIndex = 0;
  updateGalleryArrows();
}

function buildVisibleProductCards() {
  visibleProductCards = Array.from(document.querySelectorAll('.product-card'))
    .filter(card => card.style.display !== 'none');
}

function showNextProduct() {
  if (!visibleProductCards.length) buildVisibleProductCards();
  if (!visibleProductCards.length) return;

  if (currentProductIndex < 0) currentProductIndex = 0;

  let newIndex = currentProductIndex + 1;
  if (newIndex >= visibleProductCards.length) newIndex = 0;

  openProductDetail(visibleProductCards[newIndex]);
}

function showPrevProduct() {
  if (!visibleProductCards.length) buildVisibleProductCards();
  if (!visibleProductCards.length) return;

  if (currentProductIndex < 0) currentProductIndex = 0;

  let newIndex = currentProductIndex - 1;
  if (newIndex < 0) newIndex = visibleProductCards.length - 1;

  openProductDetail(visibleProductCards[newIndex]);
}

document.getElementById('cart-items').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const action = btn.dataset.action;
  const name = btn.dataset.name;
  const size = btn.dataset.size;
  if (!action || !name) return;

  if (action === 'increase') updateItemQty(name, size, 1);
  else if (action === 'decrease') updateItemQty(name, size, -1);
  else if (action === 'remove') removeFromCart(name, size);
});

// Datos de contacto de Segudab para los pedidos
const WHATSAPP_SEGUDAB = '5491137286846';

function mostrarAviso(id, texto, campos) {
  const aviso = document.getElementById(id);
  document.querySelectorAll('.campo-error').forEach(el => el.classList.remove('campo-error'));
  if (!aviso) return;
  if (!texto) { aviso.hidden = true; aviso.textContent = ''; return; }
  aviso.textContent = texto;
  aviso.hidden = false;
  (campos || []).forEach(el => el && el.classList.add('campo-error'));
  if (campos && campos[0]) campos[0].focus();
}

function numeroDePedido() {
  const d = new Date(), dos = n => String(n).padStart(2, '0');
  return 'SGD-' + dos(d.getMonth() + 1) + dos(d.getDate()) + '-' + dos(d.getHours()) + dos(d.getMinutes());
}

function finalizarCompraWhatsApp() {
  const campoNombre = document.getElementById('checkout-nombre');
  const campoTelefono = document.getElementById('checkout-telefono');
  const nombre = campoNombre.value.trim();
  const telefono = campoTelefono.value.trim();
  const email = document.getElementById('checkout-email').value.trim();

  if (cart.length === 0) {
    mostrarAviso('aviso-pedido', 'Primero agregá productos al carrito.');
    return;
  }
  const faltan = [];
  if (!nombre) faltan.push(campoNombre);
  if (!telefono) faltan.push(campoTelefono);
  if (faltan.length) {
    mostrarAviso('aviso-pedido', 'Completá tu nombre y teléfono para enviar el pedido.', faltan);
    return;
  }
  mostrarAviso('aviso-pedido', '');

  const fecha = new Date().toLocaleDateString('es-AR');
  let total = 0, hayAConsultar = false;
  const lineas = cart.map((item, i) => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    if (!item.price) hayAConsultar = true;
    return (i + 1) + '. ' + item.name + '\n' +
      '   Variante: ' + (item.size || 'A coordinar') + '\n' +
      '   Cantidad: ' + item.qty +
      (item.price ? ' · $' + formatPrice(item.price) + ' c/u · Subtotal $' + formatPrice(subtotal) : ' · Precio a consultar');
  });

  const texto =
    '*PEDIDO DESDE LA WEB* N° ' + numeroDePedido() + '\n' +
    'Fecha: ' + fecha + '\n\n' +
    '*Cliente*\n' +
    'Nombre: ' + nombre + '\n' +
    'Teléfono: ' + telefono + '\n' +
    (email ? 'Email: ' + email + '\n' : '') +
    '\n*Productos*\n' + lineas.join('\n') + '\n\n' +
    '*Total estimado: $' + formatPrice(total) + '*' +
    (hayAConsultar ? ' (sin contar los productos con precio a consultar)' : '') + '\n\n' +
    '¿Me podrían confirmar stock, precio final y formas de pago?';

  window.open('https://wa.me/' + WHATSAPP_SEGUDAB + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
}

const botonEnviarPedido = document.getElementById('btn-enviar-pedido');
if (botonEnviarPedido) botonEnviarPedido.addEventListener('click', finalizarCompraWhatsApp);
['checkout-nombre', 'checkout-telefono'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => { el.classList.remove('campo-error'); });
});


let currentCategory = 'all';
const filterButtons = document.querySelectorAll('.filter-btn');
const filterPrice = document.getElementById('filter-price');
const clearFiltersBtn = document.getElementById('clear-filters');

function updateProductCount() {
  const label = document.getElementById('product-count-text');
  const visible = visibleProductCards.length;
  if (label) label.textContent = visible === 1 ? 'Mostrando 1 producto' : `Mostrando ${visible} productos`;
}

function loadCategoryFromURL() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  if (!cat) return;

  const btn = document.querySelector(`.filter-btn[data-category="${cat}"]`);
  if (btn) {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = cat;
  }
}

function applyFilters() {
  const priceFilter = filterPrice.value;
  const cards = document.querySelectorAll('.product-card');
  visibleProductCards = [];

  cards.forEach(card => {
    const cardCat = card.dataset.category;
    const priceValue = Number(card.dataset.price);
    let show = true;

    if (currentCategory === 'calzado') {
      if (!['zapatos','borcegos','botines','botas'].includes(cardCat)) show = false;
    } else if (currentCategory !== 'all' && cardCat !== currentCategory) {
      show = false;
    }

    if (priceFilter !== 'all') {
      if (priceFilter === 'low' && priceValue >= 20000) show = false;
      if (priceFilter === 'mid' && (priceValue < 20000 || priceValue > 40000)) show = false;
      if (priceFilter === 'high' && priceValue <= 40000) show = false;
    }

    if (searchTerm) {
      const nameEl = card.querySelector('.product-name');
      const descEl = card.querySelector('.product-desc');
      const text = ((nameEl ? nameEl.textContent : '') + ' ' + (descEl ? descEl.textContent : '')).toLowerCase();
      if (!text.includes(searchTerm)) show = false;
    }

    card.style.display = show ? 'block' : 'none';
    if (show) visibleProductCards.push(card);
  });

  updateProductCount();
}

filterButtons.forEach(btn => {
  const cat = btn.dataset.category;
  if (!cat) return;

  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.category;
    applyFilters();
  });
});

filterPrice.addEventListener('change', applyFilters);

if (clearFiltersBtn) {
  clearFiltersBtn.addEventListener('click', () => {
    currentCategory = 'all';
    const allBtn = document.querySelector('.filter-btn[data-category="all"]');
    if (allBtn) {
      filterButtons.forEach(b => b.classList.remove('active'));
      allBtn.classList.add('active');
    }
    filterPrice.value = 'all';
    const filterSearch = document.getElementById('filter-search');
    searchTerm = '';
    if (filterSearch) filterSearch.value = '';
    applyFilters();
  });
}

function setupProductDetailEvents() {
  const cards = document.querySelectorAll('.product-card');

  cards.forEach(card => {
    card.addEventListener('click', () => openProductDetail(card));

    const btn = card.querySelector('.btn-small');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openProductDetail(card);
      });
    }
  });

  const overlay = document.getElementById('product-detail-overlay');
  const closeBtn = document.getElementById('detail-close-btn');
  const addBtn = document.getElementById('detail-add-btn');
  const prevBtn = document.getElementById('detail-prev-btn');
  const nextBtn = document.getElementById('detail-next-btn');

  const gPrev = document.getElementById('gallery-prev-btn');
  const gNext = document.getElementById('gallery-next-btn');

  if (closeBtn) closeBtn.addEventListener('click', closeProductDetail);

  if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showPrevProduct(); });
  if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showNextProduct(); });

  if (gPrev) gPrev.addEventListener('click', (e) => { e.stopPropagation(); showPrevGallery(); });
  if (gNext) gNext.addEventListener('click', (e) => { e.stopPropagation(); showNextGallery(); });

  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeProductDetail();
    });
  }

  const detailImage = document.getElementById('detail-image');
  const zoomOverlay = document.getElementById('image-zoom-overlay');
  const zoomImage = document.getElementById('zoom-image');

  if (detailImage && zoomOverlay && zoomImage) {
    detailImage.addEventListener('click', () => {
      if (!currentProduct || !currentProduct.imageUrl) return;
      zoomImage.src = currentProduct.imageUrl;
      zoomOverlay.style.display = 'flex';
    });

    zoomOverlay.addEventListener('click', () => {
      zoomOverlay.style.display = 'none';
    });
  }

  document.addEventListener('keydown', (e) => {
    const overlayEl = document.getElementById('product-detail-overlay');
    const isDetailOpen = overlayEl && overlayEl.style.display === 'flex';

    if (e.key === 'Escape') {
      closeProductDetail();
      const zoomOverlayEl = document.getElementById('image-zoom-overlay');
      if (zoomOverlayEl) zoomOverlayEl.style.display = 'none';
    }

    if (isDetailOpen && e.key === 'ArrowRight') { e.preventDefault(); showNextProduct(); }
    if (isDetailOpen && e.key === 'ArrowLeft')  { e.preventDefault(); showPrevProduct(); }
  });

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      if (!currentProduct) return;

      const detailSizeEl = document.getElementById('detail-size');
      const detailQtyEl  = document.getElementById('detail-qty');
      const colorEl = document.getElementById('detail-color');

      const modelOrSize = detailSizeEl ? (detailSizeEl.value || 'A coordinar') : 'A coordinar';

      const talleEl = document.getElementById('detail-talle');
      const talleWrapEl = document.getElementById('detail-talle-wrap');
      const talle = (talleWrapEl && talleWrapEl.style.display !== 'none' && talleEl && talleEl.options.length)
        ? (talleEl.value || '')
        : '';

      const color = (colorEl && colorEl.options.length) ? (colorEl.value || '') : '';

      let labelParts = [];
      if (modelOrSize) labelParts.push(modelOrSize);
      if (talle) labelParts.push(talle);
      if (color) labelParts.push(color);

      const sizeLabel = labelParts.join(' / ');

      const qty = detailQtyEl ? Math.max(1, parseInt(detailQtyEl.value || '1', 10)) : 1;

      addToCart(currentProduct.name, currentProduct.price, sizeLabel || 'A coordinar', qty);
      closeProductDetail();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  renderCart();
  loadCategoryFromURL();

  const filterSearch = document.getElementById('filter-search');
  if (filterSearch) {
    filterSearch.addEventListener('input', () => {
      searchTerm = filterSearch.value.toLowerCase().trim();
      applyFilters();
    });
  }

  applyFilters();
  setupProductDetailEvents();
  updateGalleryArrows();
});
document.querySelectorAll('.product-card').forEach(card => {
  card.addEventListener('click', () => {

document.querySelectorAll('.product-card.is-selected')
  .forEach(c => c.classList.remove('is-selected'));


card.classList.add('is-selected');
  });
});
