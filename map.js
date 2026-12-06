(() => {
  const districts = ['Homes', 'Shops', 'School', 'Shrine', 'Mendo Estate', 'Beach'];
  const sizes = [
    [768, 768],
    [768, 768],
    [512, 768],
    [768, 512],
    [512, 768],
    [512, 512],
  ];
  const byId = (id) => document.getElementById(id);
  const day = byId('map-day'),
    hour = byId('map-hour');
  const routine = byId('map-routine'),
    find = byId('map-find');
  let active = 0;

  function option(parent, value, label) {
    parent.append(new Option(label, value));
  }
  function group(parent, label) {
    const element = document.createElement('optgroup');
    element.label = label;
    parent.append(element);
    return element;
  }
  for (let n = 1; n <= 31; n++) option(day, n, 'Day ' + n);
  for (let h = 10; h <= 21; h++) option(hour, h, (h % 12 || 12) + ':00 ' + (h < 12 ? 'am' : 'pm'));
  option(routine, 'all', 'All four routines');
  for (const letter of 'ABCD') option(routine, letter, 'Routine ' + letter);
  const layouts = group(routine, 'Story events');
  townData.events.forEach((_, i) => option(layouts, 'event' + i, 'Event layout ' + (i + 1)));
  for (const [value, label] of [
    ['all', 'Everything'],
    ['person', 'All characters'],
    ['cover', 'All manga covers'],
    ['extra', 'Other field pickups'],
  ])
    option(find, value, label);
  const people = group(find, 'Characters');
  townData.names
    .map((name, i) => ({ name, i }))
    .filter((p) => p.name)
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((p) => option(people, 'p' + p.i, p.name));
  const volumes = group(find, 'Manga covers');
  townData.covers.forEach((_, i) => option(volumes, 'v' + i, 'Volume ' + (i + 1)));

  function locations() {
    const rows = new Map();
    function add(pos, type, id, label, letter) {
      if (!pos.length || !['all', type, id].includes(find.value)) return;
      const [district, x, y, door] = pos;
      const key = [id, ...pos].join(',');
      if (!rows.has(key)) rows.set(key, { district, x, y, door, type, label, letters: [] });
      if (letter) rows.get(key).letters.push(letter);
    }
    if (routine.value.startsWith('event')) {
      townData.events[Number(routine.value.slice(5))].forEach((pos, i) =>
        add(pos, 'person', 'p' + i, townData.names[i]),
      );
    } else {
      const slot = Math.floor((Number(hour.value) - 10) / 2);
      for (const letter of routine.value === 'all' ? 'ABCD' : routine.value) {
        const t = 'ABCD'.indexOf(letter) * 6 + slot;
        townData.schedule.forEach((slots, i) =>
          add(slots[t], 'person', 'p' + i, townData.names[i], letter),
        );
      }
    }
    townData.covers.forEach((pos, i) => {
      if (i < 17 === Number(day.value) < 16) add(pos, 'cover', 'v' + i, 'Manga volume ' + (i + 1));
    });
    townData.extras.forEach((pos, i) =>
      add(pos, 'extra', 'extra' + i, 'Shops pickup ' + (i + 1) + ' (reward unconfirmed)'),
    );
    return [...rows.values()];
  }
  function describe(row) {
    let text = row.label;
    if (row.door) text += ' · indoors';
    if (row.letters.length && routine.value === 'all') text += ' (' + row.letters.join('/') + ')';
    return text;
  }
  function spotsFor(rows, district) {
    const spots = new Map();
    for (const row of rows.filter((r) => r.district === district)) {
      const key = row.x + ',' + row.y;
      if (!spots.has(key)) spots.set(key, []);
      spots.get(key).push(row);
    }
    return [...spots.values()].sort((a, b) => a[0].y - b[0].y || a[0].x - b[0].x);
  }
  const buttons = new Map();
  for (const district of [4, 2, 3, 1, 0, 5]) {
    const button = document.createElement('button');
    button.type = 'button';
    const preview = document.createElement('span');
    preview.className = 'district-preview';
    preview.setAttribute('aria-hidden', 'true');
    const [w, h] = sizes[district];
    preview.style.aspectRatio = w + '/' + h;
    preview.style.backgroundImage = 'url(assets/map/' + district + '.webp)';
    button.append(preview, districts[district], document.createElement('small'));
    button.onclick = () => {
      active = district;
      render(false);
    };
    byId('districts').append(button);
    buttons.set(district, button);
  }
  function render(followSearch) {
    const rows = locations();
    if (followSearch && rows.length && !rows.some((r) => r.district === active))
      active = rows[0].district;
    const isEvent = routine.value.startsWith('event');
    byId('schedule-note').textContent = isEvent
      ? 'Possible meetings while this event is active. Progress within the scene can hide individual characters.'
      : 'A–D are four possible routines for the day. Pick one if you know it, or check all four.';
    for (const [d, button] of buttons) {
      const matches = spotsFor(rows, d);
      const n = matches.length;
      const [w, h] = sizes[d];
      const thumb = button.firstElementChild;
      thumb.replaceChildren();
      for (const [row] of matches) {
        const dot = document.createElement('i');
        dot.className = row.type;
        dot.style.left = (100 * row.x) / w + '%';
        dot.style.top = (100 * row.y) / h + '%';
        thumb.append(dot);
      }
      button.lastElementChild.textContent = n + ' ' + (n === 1 ? 'spot' : 'spots');
      button.setAttribute('aria-pressed', String(d === active));
    }
    const [width, height] = sizes[active];
    byId('district-title').textContent = districts[active];
    const plot = byId('plot');
    plot.style.aspectRatio = width + '/' + height;
    plot.style.maxWidth = width + 'px';
    plot.style.setProperty('--cell-x', (128 / width) * 100 + '%');
    plot.style.setProperty('--cell-y', (128 / height) * 100 + '%');
    const streets = byId('streets');
    streets.src = 'assets/map/' + active + '.webp';
    streets.alt = districts[active] + ' street map. Each grid cell spans 128 game pixels.';
    const spots = spotsFor(rows, active);
    byId('spot-count').textContent = 'Location list (' + spots.length + ')';
    byId('spot-list').replaceChildren();
    byId('pins').replaceChildren();
    let message =
      'Select a pin to see who or what is there. Read grid columns from A on the left. Rows start at 1 at the top.';
    if (!spots.length)
      message = rows.length
        ? 'No matches here. Select a district with a marked spot.'
        : 'No matching locations at this time. Try another hour, day or schedule.';
    if (!rows.length && find.value.startsWith('v'))
      message =
        Number(find.value.slice(1)) < 17
          ? 'This volume is available on Days 1–15.'
          : 'This volume is available from Day 16.';
    byId('pin-info').textContent = message;
    spots.forEach((entries, i) => {
      const { x, y, type } = entries[0];
      const cell = String.fromCharCode(65 + Math.floor(x / 128)) + (1 + Math.floor(y / 128));
      const description = cell + ' · ' + entries.map(describe).join('; ');
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'map-pin ' + type;
      pin.textContent = i + 1;
      pin.title = description;
      pin.setAttribute('aria-label', 'Spot ' + (i + 1) + ', ' + description);
      pin.setAttribute('aria-pressed', 'false');
      pin.style.left = (100 * x) / width + '%';
      pin.style.top = (100 * y) / height + '%';
      function select() {
        byId('pins').querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
        pin.setAttribute('aria-pressed', 'true');
        byId('pin-info').textContent =
          'Spot ' + (i + 1) + ' · ' + description + ' · (' + x + ', ' + y + ')';
      }
      pin.onclick = select;
      byId('pins').append(pin);
      const entry = document.createElement('li');
      const link = document.createElement('button');
      link.type = 'button';
      link.textContent = description;
      link.onclick = () => {
        select();
        pin.focus();
      };
      entry.append(link);
      byId('spot-list').append(entry);
    });
  }
  for (const control of [day, hour, routine, find]) control.onchange = () => render(true);
  render(false);
})();
