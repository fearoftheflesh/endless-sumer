// BPS1 uses biased variable-length integers and relative offsets for copy actions.
function applyBps(source, patch) {
  const end = patch.length - 12;
  if (end < 7 || String.fromCharCode(...patch.subarray(0, 4)) !== 'BPS1')
    throw Error('Invalid BPS header.');
  let pos = 4;
  function number() {
    let value = 0,
      scale = 1;
    while (pos < end && Number.isSafeInteger(scale)) {
      const byte = patch[pos++];
      value += (byte & 127) * scale;
      if (!Number.isSafeInteger(value)) break;
      if (byte & 128) return value;
      scale *= 128;
      value += scale;
    }
    throw Error('Invalid patch number.');
  }
  if (number() !== source.length) throw Error('Source size mismatch.');
  const size = number();
  if (size !== 67108864) throw Error('Unexpected output size.');
  const metadata = number();
  pos += metadata;
  const target = new Uint8Array(size);
  let written = 0,
    sourceOffset = 0,
    targetOffset = 0;
  while (pos < end && written < size) {
    const action = number(),
      mode = action % 4,
      length = Math.floor(action / 4) + 1;
    if (length > size - written) throw Error('Invalid patch length.');
    if (mode === 0) target.set(source.subarray(written, written + length), written);
    else if (mode === 1) {
      if (length > end - pos) throw Error('Incomplete patch data.');
      target.set(patch.subarray(pos, pos + length), written);
      pos += length;
    } else {
      const relative = number(),
        delta = Math.floor(relative / 2) * (relative % 2 ? -1 : 1);
      if (mode === 2) {
        sourceOffset += delta;
        if (sourceOffset < 0 || sourceOffset + length > source.length)
          throw Error('Source copy out of bounds.');
        target.set(source.subarray(sourceOffset, sourceOffset + length), written);
        sourceOffset += length;
      } else {
        targetOffset += delta;
        if (targetOffset < 0 || targetOffset >= written) throw Error('Target copy out of bounds.');
        for (let j = 0; j < length; j++) target[written + j] = target[targetOffset++];
      }
    }
    written += length;
  }
  if (pos !== end || written !== size) throw Error('Incomplete patch.');
  return target;
}

const expected = {
  source: '63305cc741b7177299b3777f80dc553600bf9c1b96a5701daa32744ea90a46db',
  patch: '3423db1c0562ec4690eb3ae02214d30e525047053d51a8476a744587c5343908',
  target: 'fcc9b626c948e880960c59e930d1c126221759fee8bf6a20ab336495262a62e5',
};
async function hash(data) {
  if (!globalThis.crypto?.subtle)
    throw Error(
      'Open the site over HTTPS, localhost, or use the standalone HTML in a current browser.',
    );
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
const picker = document.querySelector('#rom'),
  statusLine = document.querySelector('#status');
const result = document.querySelector('#save'),
  button = document.querySelector('#apply');
let outputUrl;
function clearResult() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  result.hidden = true;
  result.removeAttribute('href');
  outputUrl = null;
}
picker.onchange = () => {
  clearResult();
  button.disabled = !picker.files.length;
  statusLine.textContent = picker.files.length
    ? 'Ready to check your file.'
    : 'Choose your Japanese .nds file to begin.';
};
document.querySelector('#patch-form').onsubmit = async (event) => {
  event.preventDefault();
  const file = picker.files[0];
  if (!file || button.disabled) return;
  clearResult();
  picker.disabled = button.disabled = true;
  try {
    if (file.size !== 67108864)
      throw Error('Use the extracted, untrimmed 64 MiB Japanese .nds file.');
    statusLine.textContent = 'Checking the cartridge dump…';
    const source = new Uint8Array(await file.arrayBuffer()),
      digest = await hash(source);
    if (digest === expected.target) throw Error('This ROM already has the current English patch.');
    if (digest !== expected.source)
      throw Error(
        'This file does not match the clean Japanese release. Start with an unmodified AURJ dump.',
      );
    statusLine.textContent = 'Applying the English patch…';
    const response = await fetch(document.querySelector('#bps').href);
    if (!response.ok) throw Error('Could not load the BPS patch. Retry or download it separately.');
    const patch = new Uint8Array(await response.arrayBuffer());
    if ((await hash(patch)) !== expected.patch)
      throw Error('Patch verification failed. Refresh the page and retry.');
    const target = applyBps(source, patch);
    if ((await hash(target)) !== expected.target) throw Error('Output verification failed.');
    outputUrl = URL.createObjectURL(new Blob([target], { type: 'application/octet-stream' }));
    result.href = outputUrl;
    result.hidden = false;
    statusLine.textContent = 'Verified. Your English ROM is ready to save.';
    result.focus();
  } catch (error) {
    statusLine.textContent = error.message;
  } finally {
    picker.disabled = false;
    button.disabled = !picker.files.length;
  }
};
