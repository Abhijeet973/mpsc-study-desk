const atlasPages = {
  maharashtra: { title:'Maharashtra', subtitle:'36 districts', scale:0.95,
    source:'https://sdma.maharashtra.gov.in/en/maharashtra/' },
  india: { title:'India', subtitle:'28 states and 8 Union Territories', scale:0.94,
    source:'https://nwdp.nwic.gov.in/hi/dataset/state-boundary' },
  world: { title:'World', subtitle:'Major physical features and strategic locations', scale:1,
    source:'https://www.naturalearthdata.com/about/terms-of-use/' }
};
const atlasColors = { Water:'#196dac', Relief:'#9b592a', Sites:'#6847a1' };
const atlasRegionColors = ['#b9d9bc','#d4e1b7','#b3d3ca','#dddabb','#c3d7d4','#c4dcbf'];
let atlasCleanup = () => {};

function showAtlas(key) {
  const page = atlasPages[key];
  const data = window.ATLAS_DETAILS?.[key];
  atlasCleanup();
  view = 'map-' + key;
  if (!page || !data || !window.ATLAS_BOUNDARIES?.[key]) {
    render('<h1>Study maps</h1><p>The offline atlas files could not be opened.</p>');
    return;
  }
  render(`<div class="atlas-head">
    <div><h1>${esc(page.title)} map</h1><p>${esc(page.subtitle)}</p></div>
    <nav class="atlas-tabs" aria-label="Map sections">${Object.entries(atlasPages).map(([id, item]) =>
      `<button class="secondary" data-atlas-page="${id}" aria-current="${id === key ? 'page' : 'false'}">${esc(item.title)}</button>`).join('')}</nav>
  </div>
  <div class="atlas-layout">
    <div class="atlas-panel atlas-map-panel">
      <div class="atlas-toolbar">
        <div class="atlas-layers" aria-label="Map layers">
          ${Object.keys(atlasColors).map(type => `<label><input type="checkbox" data-layer="${type}" checked><span class="atlas-swatch ${type.toLowerCase()}"></span>${type}</label>`).join('')}
          ${key === 'world' ? '' : '<label><input type="checkbox" id="atlas-labels" checked>Names</label>'}
        </div>
        <div class="atlas-zoom">
          <button class="secondary" id="atlas-out" aria-label="Zoom out">−</button>
          <button class="secondary" id="atlas-in" aria-label="Zoom in">+</button>
          <button class="secondary" id="atlas-reset">Reset view</button>
        </div>
      </div>
      <canvas id="atlas-map" aria-label="${esc(page.title)} map. Use the place list to select an area or feature with the keyboard."></canvas>
      <p class="atlas-hint">Select an area, river or marker. Drag to pan. River lines are simplified for study.</p>
    </div>
    <section class="atlas-panel atlas-details">
      <label for="atlas-search">Find a place or feature</label>
      <input id="atlas-search" type="search" placeholder="Search this map">
      <label class="sr-only" for="atlas-places">Matching places</label>
      <select id="atlas-places" size="5"></select>
      <div id="atlas-description" aria-live="polite"><p class="muted">Select a place to see its details.</p></div>
      <button class="secondary" id="atlas-centre" hidden>Centre on map</button>
    </section>
  </div>
  <p class="atlas-sources">Reference map · <a href="${page.source}" target="_blank" rel="noreferrer">Source</a> · <a href="ATLAS_SOURCES.md" target="_blank" rel="noreferrer">Data credits</a></p>`);
  document.querySelectorAll('[data-atlas-page]').forEach(button =>
    button.addEventListener('click', () => showAtlas(button.dataset.atlasPage)));
  mountAtlas(key, page, data);
}

function atlasBounds(polygons) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  for (const polygon of polygons) for (const ring of polygon) for (const [x,y] of ring) {
    bounds[0] = Math.min(bounds[0], x); bounds[1] = Math.min(bounds[1], y);
    bounds[2] = Math.max(bounds[2], x); bounds[3] = Math.max(bounds[3], y);
  }
  return bounds;
}

function mountAtlas(key, page, data) {
  const canvas = document.querySelector('#atlas-map');
  const context = canvas.getContext('2d');
  const search = document.querySelector('#atlas-search');
  const list = document.querySelector('#atlas-places');
  const description = document.querySelector('#atlas-description');
  const centre = document.querySelector('#atlas-centre');
  const project = ([longitude, latitude]) => [longitude * page.scale, -latitude];
  const source = window.ATLAS_BOUNDARIES[key];
  const regions = source.map((row, index) => {
    const [id, fallback] = row;
    const polygons = row.at(-1).map(polygon => polygon.map(ring => ring.map(project)));
    const path = new Path2D();
    for (const polygon of polygons) for (const ring of polygon) {
      path.moveTo(...ring[0]);
      for (const point of ring.slice(1)) path.lineTo(...point);
      path.closePath();
    }
    const fields = data.regions[id] || { name:fallback, centre:row[2] };
    const bounds = atlasBounds(polygons);
    const label = key === 'maharashtra' && id === '469' ? 'Sambhajinagar'
      : key === 'maharashtra' && id === '483' ? 'Mumbai Sub.' : fields.name;
    return { ...fields, label, alias:fallback, id:'region-' + id, path, polygons, bounds,
      color:atlasRegionColors[index % atlasRegionColors.length] };
  });
  const features = data.features.map((item, index) => ({ ...item, id:'feature-' + index,
    point:item.location ? project(item.location) : null, points:item.route?.map(project) }));
  const all = [...regions, ...features];
  const [west,north,east,south] = atlasBounds(regions.flatMap(region => region.polygons));
  const enabled = new Set(Object.keys(atlasColors));
  let width = 0, height = 0, ratio = 1, baseScale = 1, zoom = 1;
  let offsetX = 0, offsetY = 0, selected = null, hovered = null, pointer = null;
  let showLabels = key !== 'world';

  const screen = ([x,y]) => [x * baseScale * zoom + offsetX, y * baseScale * zoom + offsetY];
  const toMap = (x,y) => [(x - offsetX) / (baseScale * zoom), (y - offsetY) / (baseScale * zoom)];
  const areaLabel = value => Number.isFinite(value) && value > 0 ? value.toLocaleString('en-IN') + ' km²' : '';

  function draw() {
    context.setTransform(ratio,0,0,ratio,0,0);
    context.clearRect(0,0,width,height);
    context.fillStyle = '#e4f1f5';
    context.fillRect(0,0,width,height);
    const scale = baseScale * zoom;
    context.save();
    context.translate(offsetX,offsetY);
    context.scale(scale,scale);
    for (const region of regions) {
      context.fillStyle = selected === region ? '#5c9b75' : hovered === region ? '#8dbca2' : region.color;
      context.fill(region.path,'evenodd');
      context.lineWidth = (selected === region ? 2 : 0.65) / scale;
      context.strokeStyle = selected === region ? '#1d513e' : '#648982';
      context.stroke(region.path);
    }
    context.restore();
    if (showLabels) {
      context.font = '600 10px "Segoe UI", sans-serif';
      const occupied = [];
      for (const region of regions) {
        const [l,t,r,b]=region.bounds;
        const [x,y]=screen([(l+r)/2,(t+b)/2]);
        const half=context.measureText(region.label).width/2;
        if (x<half || x>width-half || y<9 || y>height-6 ||
            occupied.some(([lx,ly,lw])=>Math.abs(y-ly)<12 && Math.abs(x-lx)<half+lw+3)) continue;
        occupied.push([x,y,half]);
        context.strokeStyle='#edf6e9'; context.lineWidth=2.5;
        context.strokeText(region.label,x-half,y);
        context.fillStyle='#26473e'; context.fillText(region.label,x-half,y);
      }
    }
    for (const item of features) {
      if (!enabled.has(item.type) || !item.points) continue;
      context.beginPath();
      context.moveTo(...screen(item.points[0]));
      for (const point of item.points.slice(1)) context.lineTo(...screen(point));
      context.lineWidth = selected === item ? 4 : hovered === item ? 3 : 1.6;
      context.strokeStyle = atlasColors[item.type];
      context.stroke();
    }
    for (const item of features) {
      if (!enabled.has(item.type) || !item.point) continue;
      const [x,y] = screen(item.point);
      const radius = item === selected || item === hovered ? 6 : 3.5;
      context.beginPath();
      if (item.type === 'Relief') {
        context.moveTo(x,y-radius-1); context.lineTo(x-radius,y+radius);
        context.lineTo(x+radius,y+radius); context.closePath();
      } else {
        context.arc(x,y,radius,0,Math.PI*2);
      }
      context.fillStyle = atlasColors[item.type]; context.fill();
      context.strokeStyle = '#fff'; context.lineWidth = 1; context.stroke();
    }
    const focus = hovered || selected;
    if (focus) {
      const target = focus.point || focus.points?.[Math.floor(focus.points.length/2)] ||
        [(focus.bounds[0]+focus.bounds[2])/2,(focus.bounds[1]+focus.bounds[3])/2];
      const [x,y] = screen(target);
      context.font = '600 13px "Segoe UI", sans-serif';
      const label = focus.name;
      const labelWidth = Math.min(width-12,context.measureText(label).width+18);
      const left = Math.max(6,Math.min(width-labelWidth-6,x-labelWidth/2));
      const top = Math.max(6,Math.min(height-29,y-33));
      context.fillStyle = '#153c42'; context.fillRect(left,top,labelWidth,24);
      context.fillStyle = '#fff'; context.fillText(label,left+9,top+16,labelWidth-18);
    }
  }

  function reset() {
    zoom = 1;
    offsetX = (width - baseScale * (west + east)) / 2;
    offsetY = (height - baseScale * (north + south)) / 2;
    draw();
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    baseScale = Math.min((width - 20) / (east - west), (height - 20) / (south - north));
    reset();
  }

  function entries() {
    const query = search.value.trim().toLocaleLowerCase().normalize('NFC');
    const match = all.filter(item => (!item.type || enabled.has(item.type)) &&
      (query || key !== 'world' || item.type) &&
      (!query || [item.name,item.alias,item.type,item.centre,item.water,item.terrain,item.places]
        .some(value => String(value || '').toLocaleLowerCase().normalize('NFC').includes(query))));
    list.innerHTML = match.length ? match.sort((a,b) => a.name.localeCompare(b.name))
      .map(item => `<option value="${item.id}">${esc(item.name)}${item.type ? ' · ' + item.type : ''}</option>`).join('')
      : '<option disabled>No places match</option>';
    list.value = selected?.id || '';
  }

  function select(item) {
    if (!item) return;
    selected = item;
    list.value = item.id;
    centre.hidden = false;
    const details = item.type ? [] : [
      [key === 'maharashtra' ? 'Headquarters and division' : key === 'india' ? 'Capital and status' : 'Continent', item.centre],
      ['Area', areaLabel(item.area)], ['Rivers and waters', item.water], ['Hills and landforms', item.terrain],
      ['Important places', item.places]
    ].filter(([,value])=>value);
    description.innerHTML = `<h2>${esc(item.name)}</h2>${item.type
      ? `<p><b>${esc(item.type)}</b> · ${esc(item.description)}</p>` :
      `<dl>${details.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`}`;
    draw();
  }

  function pick(x,y) {
    const point = features.findLast(item => item.point && enabled.has(item.type) &&
      Math.hypot(x-screen(item.point)[0],y-screen(item.point)[1]) < 8);
    if (point) return point;
    for (const item of features) {
      if (!item.points || !enabled.has(item.type)) continue;
      for (let index = 1; index < item.points.length; index++) {
        const [a,b] = screen(item.points[index-1]), [c,d] = screen(item.points[index]);
        const dx = c-a, dy = d-b;
        const fraction = Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy || 1)));
        if (Math.hypot(a+fraction*dx-x,b+fraction*dy-y) < 5) return item;
      }
    }
    const [u,v] = toMap(x,y);
    context.save();
    context.setTransform(1,0,0,1,0,0);
    const region = regions.find(item => u>=item.bounds[0] && u<=item.bounds[2] &&
      v>=item.bounds[1] && v<=item.bounds[3] && context.isPointInPath(item.path,u,v,'evenodd'));
    context.restore();
    return region;
  }

  function zoomBy(factor, x=width/2, y=height/2) {
    const next = Math.max(1,Math.min(12,zoom*factor));
    offsetX = x - (x-offsetX)*next/zoom; offsetY = y - (y-offsetY)*next/zoom;
    zoom = next;
    draw();
  }

  const local = event => { const rect=canvas.getBoundingClientRect(); return [event.clientX-rect.left,event.clientY-rect.top]; };
  canvas.addEventListener('pointerdown', event => {
    const [x,y] = local(event);
    pointer = { x,y,moved:false,id:event.pointerId };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    const [x,y] = local(event);
    if (pointer) {
      const dx=x-pointer.x,dy=y-pointer.y;
      if (pointer.moved || Math.hypot(dx,dy)>3) {
        offsetX+=dx; offsetY+=dy; pointer={x,y,moved:true,id:pointer.id};
        canvas.style.cursor='grabbing'; draw();
      }
    } else {
      hovered=pick(x,y); canvas.style.cursor=hovered?'pointer':'grab'; draw();
    }
  });
  canvas.addEventListener('pointerup', event => {
    if (!pointer?.moved) select(pick(...local(event)));
    pointer=null; canvas.style.cursor='grab';
  });
  canvas.addEventListener('pointercancel', () => { pointer=null; });
  canvas.addEventListener('pointerleave', () => { hovered=null; draw(); });
  canvas.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault(); zoomBy(event.deltaY<0?1.25:0.8,...local(event));
  }, { passive:false });
  document.querySelector('#atlas-in').onclick=()=>zoomBy(1.5);
  document.querySelector('#atlas-out').onclick=()=>zoomBy(1/1.5);
  document.querySelector('#atlas-reset').onclick=reset;
  const labelControl=document.querySelector('#atlas-labels');
  if (labelControl) labelControl.onchange=()=>{showLabels=labelControl.checked;draw();};
  centre.onclick=() => {
    if (!selected) return;
    const target=selected.point || selected.points?.[Math.floor(selected.points.length/2)] ||
      [(selected.bounds[0]+selected.bounds[2])/2,(selected.bounds[1]+selected.bounds[3])/2];
    zoom=Math.min(12,Math.max(zoom,selected.type?3:2.5));
    offsetX=width/2-target[0]*baseScale*zoom; offsetY=height/2-target[1]*baseScale*zoom; draw();
  };
  search.addEventListener('input',entries);
  list.addEventListener('change',() => select(all.find(item => item.id === list.value)));
  document.querySelectorAll('[data-layer]').forEach(control => control.addEventListener('change',() => {
    if (control.checked) enabled.add(control.dataset.layer);
    else enabled.delete(control.dataset.layer);
    if (selected?.type && !enabled.has(selected.type)) {
      selected=null; centre.hidden=true; description.innerHTML='';
    }
    hovered=null; entries(); draw();
  }));
  entries();
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  atlasCleanup=()=>observer.disconnect();
  resize();
}
