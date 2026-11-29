// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: x0 => new Int16Array(x0),
      AC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      AD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      AE: o => o.length,
      AF: x0 => x0.length,
      AG: (x0,x1) => x0.segment(x1),
      AH: x0 => x0.value,
      AI: x0 => x0.pop(),
      AJ: (x0,x1) => { x0.type = x1 },
      AK: x0 => x0.parentNode,
      B: s => printToConsole(s),
      BB: x0 => new Uint16Array(x0),
      BC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      BD: (x0,x1) => x0.closest(x1),
      BE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      BF: (x0,x1) => x0.exec(x1),
      BG: x0 => x0.index,
      BH: x0 => x0.selectionDirection,
      BI: x0 => x0.exitFullscreen(),
      BJ: (x0,x1) => x0.querySelector(x1),
      BK: x0 => x0.length,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: x0 => new Int32Array(x0),
      CC: (x0,x1) => x0.querySelector(x1),
      CD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      CE: x0 => x0.language,
      CF: x0 => x0.flags,
      CG: x0 => x0.next(),
      CH: x0 => x0.selectionStart,
      CI: () => globalThis.document,
      CJ: x0 => x0.head,
      CK: x0 => x0.files,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      DC: (x0,x1) => x0.item(x1),
      DD: (handle) => clearTimeout(handle),
      DE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      DF: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      DG: x0 => x0.value,
      DH: x0 => x0.selectionEnd,
      DI: x0 => x0.requestFullscreen(),
      DJ: x0 => x0.nextSibling,
      DK: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: x0 => new Uint32Array(x0),
      EC: x0 => x0.length,
      ED: x0 => x0.maxTouchPoints,
      EE: () => globalThis.window.FinalizationRegistry,
      EF: o => o instanceof RegExp,
      EG: x0 => x0.done,
      EH: (x0,x1) => { x0.name = x1 },
      EI: x0 => x0.documentElement,
      EJ: (x0,x1) => x0.debug(x1),
      EK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      F: () => new Error().stack,
      FB: x0 => new Float32Array(x0),
      FC: (x0,x1) => x0.querySelectorAll(x1),
      FD: x0 => x0.platform,
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: (a, s) => a.join(s),
      FG: (o, m, a) => o[m].apply(o, a),
      FH: (x0,x1) => { x0.placeholder = x1 },
      FI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      FJ: (x0,x1) => x0.removeAttribute(x1),
      FK: x0 => x0.target,
      G: s => JSON.stringify(s),
      GB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      GC: (x0,x1) => x0.getAttribute(x1),
      GD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      GE: x0 => new window.FinalizationRegistry(x0),
      GF: (x0,x1) => x0.error(x1),
      GG: x0 => x0.iterator,
      GH: (x0,x1) => { x0.autocomplete = x1 },
      GI: (a, s, e) => a.slice(s, e),
      GJ: x0 => x0.load(),
      GK: (x0,x1) => { x0.display = x1 },
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: x0 => new Float64Array(x0),
      HC: x0 => x0.remove(),
      HD: Date.now,
      HE: (x0,x1) => x0.unregister(x1),
      HF: () => globalThis.console,
      HG: () => globalThis.Symbol,
      HH: (x0,x1) => { x0.type = x1 },
      HI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      HJ: (x0,x1) => { x0.loop = x1 },
      HK: (x0,x1) => { x0.accept = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      IC: (x0,x1) => x0.appendChild(x1),
      ID: (x0,x1) => x0.contains(x1),
      IE: x0 => x0.preventDefault(),
      IF: s => s.trimRight(),
      IG: (x0,x1) => new Intl.Segmenter(x0,x1),
      IH: (x0,x1) => { x0.name = x1 },
      II: x0 => x0.id,
      IJ: (x0,x1) => { x0.volume = x1 },
      IK: (x0,x1) => { x0.multiple = x1 },
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: x0 => new ArrayBuffer(x0),
      JC: (x0,x1) => x0.append(x1),
      JD: (decoder, codeUnits) => decoder.decode(codeUnits),
      JE: x0 => x0.parent,
      JF: x0 => x0.blur(),
      JG: x0 => x0.Segmenter,
      JH: (x0,x1) => { x0.placeholder = x1 },
      JI: x0 => x0.offsetHeight,
      JJ: (x0,x1) => { x0.muted = x1 },
      JK: (x0,x1) => { x0.draggable = x1 },
      K: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      KB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      KC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      KD: () => new TextDecoder("utf-8", {fatal: true}),
      KE: x0 => x0.timeStamp,
      KF: x0 => x0.button,
      KG: x0 => x0.buffer,
      KH: (x0,x1) => { x0.scrollTop = x1 },
      KI: x0 => x0.offsetWidth,
      KJ: x0 => x0.currentTime,
      KK: (x0,x1) => { x0.type = x1 },
      L: o => o === undefined,
      LB: (x0,x1,x2) => new DataView(x0,x1,x2),
      LC: x0 => x0.style,
      LD: () => new TextDecoder("utf-8", {fatal: false}),
      LE: (x0,x1) => x0.hasAttribute(x1),
      LF: (x0,x1) => x0.prepend(x1),
      LG: x0 => x0.wasmMemory,
      LH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      LI: x0 => x0.stopPropagation(),
      LJ: (x0,x1) => x0.start(x1),
      LK: x0 => x0.extraAssets,
      M: o => String(o),
      MB: (o, p) => o[p],
      MC: x0 => x0.debugShowSemanticsNodes,
      MD: (a, i, v) => a[i] = v,
      ME: x0 => x0.type,
      MF: x0 => x0.parentElement,
      MG: () => globalThis.window._flutter_skwasmInstance,
      MH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      MI: x0 => x0.disabled,
      MJ: (x0,x1) => x0.end(x1),
      MK: x0 => x0.fontManifest,
      N: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      NB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      NC: o => o,
      ND: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      NE: (x0,x1) => x0.getModifierState(x1),
      NF: x0 => x0.innerHeight,
      NG: () => new TextDecoder(),
      NH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      NI: (x0,x1) => { x0.min = x1 },
      NJ: x0 => x0.length,
      NK: x0 => x0.assetManifest,
      O: (x0,x1) => x0.didCreateEngineInitializer(x1),
      OB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      OC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      OD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      OE: x0 => x0.buttons,
      OF: x0 => x0.innerWidth,
      OG: (map, o, v) => map.set(o, v),
      OH: x0 => x0.keyCode,
      OI: (x0,x1) => { x0.max = x1 },
      OJ: x0 => x0.buffered,
      OK: x0 => x0.buildConfig,
      P: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PB: o => o.byteOffset,
      PC: (x0,x1) => x0.warn(x1),
      PD: (s) => +s,
      PE: x0 => x0.ctrlKey,
      PF: x0 => x0.height,
      PG: (map, o) => map.get(o),
      PH: (x0,x1) => x0.scrollIntoView(x1),
      PI: (x0,x1) => { x0.disabled = x1 },
      PJ: (x0,x1) => { x0.playbackRate = x1 },
      PK: x0 => x0.length,
      Q: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      QB: o => o.buffer,
      QC: x0 => x0.console,
      QD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      QE: x0 => x0.getBoundingClientRect(),
      QF: x0 => x0.width,
      QG: () => new WeakMap(),
      QH: x0 => x0.multiViewEnabled,
      QI: (x0,x1) => { x0.scrollLeft = x1 },
      QJ: x0 => x0.pause(),
      QK: x0 => x0.getReader(),
      R: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      RB: Function.prototype.call.bind(DataView.prototype.getUint8),
      RC: () => globalThis.window,
      RD: s => s.trim(),
      RE: x0 => x0.y,
      RF: x0 => x0.clientHeight,
      RG: x0 => x0.debugSkipFontRetryDelay,
      RH: (x0,x1) => x0.replaceWith(x1),
      RI: (x0,x1) => { x0.spellcheck = x1 },
      RJ: x0 => x0.play(),
      RK: x0 => x0.value,
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      SB: (b, o) => new DataView(b, o),
      SC: (o, c) => o instanceof c,
      SD: x0 => x0.classList,
      SE: x0 => x0.x,
      SF: x0 => x0.clientWidth,
      SG: x0 => x0.status,
      SH: (x0,x1) => { x0.className = x1 },
      SI: (x0,x1) => { x0.disabled = x1 },
      SJ: x0 => x0.message,
      SK: x0 => x0.done,
      T: x0 => new Promise(x0),
      TB: (b, o, l) => new DataView(b, o, l),
      TC: (string, token) => string.split(token),
      TD: x0 => x0.relatedTarget,
      TE: x0 => x0.top,
      TF: x0 => x0.isConnected,
      TG: (x0,x1,x2) => x0.set(x1,x2),
      TH: (x0,x1) => { x0.tabIndex = x1 },
      TI: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      TJ: x0 => x0.name,
      TK: x0 => x0.read(),
      U: (x0,x1,x2) => x0.call(x1,x2),
      UB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      UC: o => o instanceof Array,
      UD: x0 => x0.hasFocus(),
      UE: x0 => x0.left,
      UF: x0 => x0.unicode,
      UG: x0 => x0.arrayBuffer(),
      UH: (x0,x1) => { x0.action = x1 },
      UI: (x0,x1) => x0.getContext(x1),
      UJ: (x0,x1) => { x0.currentTime = x1 },
      UK: x0 => x0.body,
      V: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      VB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      VC: (a, i) => a[i],
      VD: x0 => x0.shiftKey,
      VE: x0 => x0.scrollTop,
      VF: x0 => x0.index,
      VG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      VH: (x0,x1) => { x0.method = x1 },
      VI: (x0,x1) => { x0.height = x1 },
      VJ: (x0,x1) => { x0.src = x1 },
      VK: (x0,x1) => new OffscreenCanvas(x0,x1),
      W: x0 => new Array(x0),
      WB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      WC: a => a.length,
      WD: x0 => x0.body,
      WE: x0 => x0.offsetTop,
      WF: (x0,x1) => { x0.lastIndex = x1 },
      WG: (x0,x1) => x0.fetch(x1),
      WH: (x0,x1) => { x0.noValidate = x1 },
      WI: (x0,x1) => { x0.width = x1 },
      WJ: x0 => x0.message,
      WK: x0 => x0.assetBase,
      X: o => [o],
      XB: (t, s) => t.set(s),
      XC: x0 => x0.userAgent,
      XD: x0 => x0.visibilityState,
      XE: x0 => x0.scrollLeft,
      XF: x0 => x0.dotAll,
      XG: x0 => x0.fontFallbackBaseUrl,
      XH: x0 => x0.click(),
      XI: (x0,x1) => x0.transferFromImageBitmap(x1),
      XJ: x0 => x0.code,
      XK: x0 => x0.loader,
      Y: (o0, o1) => [o0, o1],
      YB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      YC: x0 => x0.navigator,
      YD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      YE: x0 => x0.offsetLeft,
      YF: x0 => x0.ignoreCase,
      YG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      YH: (x0,x1) => x0.getElementsByClassName(x1),
      YI: x0 => x0.height,
      YJ: x0 => x0.error,
      YK: () => globalThis._flutter,
      Z: (o0, o1, o2) => [o0, o1, o2],
      ZB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      ZC: Function.prototype.call.bind(String.prototype.toLowerCase),
      ZD: x0 => x0.disconnect(),
      ZE: x0 => x0.offsetParent,
      ZF: x0 => x0.multiline,
      ZG: x0 => x0.history,
      ZH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZI: x0 => x0.width,
      ZJ: x0 => x0.videoWidth,
      a: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      aB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      aC: Object.is,
      aD: x0 => new Intl.Locale(x0),
      aE: x0 => x0.offsetY,
      aF: x0 => x0.head,
      aG: x0 => x0.search,
      aH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aI: x0 => x0.rasterEndMilliseconds,
      aJ: x0 => x0.videoHeight,
      b: (x0,x1,x2) => { x0[x1] = x2 },
      bB: Function.prototype.call.bind(DataView.prototype.getUint32),
      bC: x0 => x0.vendor,
      bD: x0 => x0.region,
      bE: x0 => x0.offsetX,
      bF: (x0,x1) => { x0.content = x1 },
      bG: x0 => x0.location,
      bH: (x0,x1) => x0.dispatchEvent(x1),
      bI: x0 => x0.rasterStartMilliseconds,
      bJ: x0 => x0.duration,
      c: o => o,
      cB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      cC: (x0,x1) => x0.createTextNode(x1),
      cD: x0 => x0.script,
      cE: (o, p, r) => o.replaceAll(p, () => r),
      cF: (x0,x1) => { x0.name = x1 },
      cG: x0 => x0.pathname,
      cH: (x0,x1) => x0.createEvent(x1),
      cI: x0 => x0.imageBitmaps,
      cJ: (x0,x1) => { x0.playsInline = x1 },
      d: (o, p) => o[p],
      dB: Function.prototype.call.bind(DataView.prototype.getInt32),
      dC: (x0,x1) => { x0.id = x1 },
      dD: x0 => x0.language,
      dE: x0 => x0.deltaMode,
      dF: (x0,x1) => x0.removeChild(x1),
      dG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      dH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      dI: x0 => x0.canvasKitMaximumSurfaces,
      dJ: (x0,x1) => { x0.controls = x1 },
      e: () => globalThis,
      eB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      eC: (x0,x1) => { x0.nonce = x1 },
      eD: x0 => x0.languages,
      eE: x0 => x0.deltaY,
      eF: x0 => x0.firstChild,
      eG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      eH: x0 => x0.readText(),
      eI: x0 => x0.hostElement,
      eJ: (x0,x1) => { x0.autoplay = x1 },
      f: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      fB: o => o instanceof Uint16Array,
      fC: x0 => x0.nonce,
      fD: (x0,x1) => x0.observe(x1),
      fE: x0 => x0.deltaX,
      fF: x0 => x0.viewConstraints,
      fG: o => Object.keys(o),
      fH: x0 => x0.clipboard,
      fI: x0 => x0.location,
      fJ: (x0,x1) => { x0.width = x1 },
      g: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      gB: Function.prototype.call.bind(DataView.prototype.getUint16),
      gC: () => globalThis.window.flutterConfiguration,
      gD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gE: x0 => x0.wheelDeltaY,
      gF: x0 => x0.hostElement,
      gG: x0 => x0.state,
      gH: (x0,x1) => x0.writeText(x1),
      gI: (x0,x1) => x0.getModifierState(x1),
      gJ: (x0,x1) => { x0.height = x1 },
      h: (x0,x1) => ({addView: x0,removeView: x1}),
      hB: o => o instanceof Int16Array,
      hC: (x0,x1) => x0.attachShadow(x1),
      hD: x0 => new ResizeObserver(x0),
      hE: x0 => x0.wheelDeltaX,
      hF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hG: x0 => x0.hash,
      hH: x0 => x0.unlock(),
      hI: x0 => x0.metaKey,
      hJ: (x0,x1) => { x0.border = x1 },
      i: (l, r) => l === r,
      iB: Function.prototype.call.bind(DataView.prototype.getInt16),
      iC: (x0,x1) => x0.createElement(x1),
      iD: (x0,x1) => x0.getPropertyValue(x1),
      iE: x0 => x0.bottom,
      iF: x0 => ({runApp: x0}),
      iG: x0 => x0.state,
      iH: (x0,x1) => x0.lock(x1),
      iI: x0 => x0.altKey,
      iJ: x0 => x0.style,
      j: x0 => x0.random(),
      jB: o => o instanceof Uint8ClampedArray,
      jC: x0 => x0.scale,
      jD: x0 => globalThis.parseFloat(x0),
      jE: x0 => x0.right,
      jF: () => typeof dartUseDateNowForTicks !== "undefined",
      jG: (x0,x1) => x0.go(x1),
      jH: x0 => x0.orientation,
      jI: x0 => x0.ctrlKey,
      jJ: (x0,x1) => x0.querySelector(x1),
      k: o => o,
      kB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      kC: x0 => x0.visualViewport,
      kD: (x0,x1) => x0.getComputedStyle(x1),
      kE: x0 => x0.clientY,
      kF: () => Date.now(),
      kG: (x0,x1) => x0.querySelectorAll(x1),
      kH: (x0,x1) => x0.querySelector(x1),
      kI: x0 => x0.isComposing,
      kJ: x0 => x0.body,
      l: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      lB: Function.prototype.call.bind(DataView.prototype.setInt32),
      lC: x0 => x0.devicePixelRatio,
      lD: x0 => x0.documentElement,
      lE: x0 => x0.clientX,
      lF: () => 1000 * performance.now(),
      lG: (d, digits) => d.toFixed(digits),
      lH: (x0,x1) => { x0.title = x1 },
      lI: x0 => x0.code,
      lJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      m: () => globalThis.Math,
      mB: Function.prototype.call.bind(DataView.prototype.setUint32),
      mC: x0 => x0.height,
      mD: x0 => x0.computedStyleMap(),
      mE: x0 => x0.changedTouches,
      mF: (x0,x1) => x0.requestAnimationFrame(x1),
      mG: x0 => x0.maxHeight,
      mH: (x0,x1) => x0.vibrate(x1),
      mI: x0 => x0.repeat,
      mJ: x0 => x0.click(),
      n: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      nB: Function.prototype.call.bind(DataView.prototype.setInt16),
      nC: x0 => x0.width,
      nD: (x0,x1) => x0.get(x1),
      nE: x0 => x0.key,
      nF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nG: x0 => x0.maxWidth,
      nH: x0 => x0.content,
      nI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nJ: (x0,x1) => x0.removeChild(x1),
      o: b => !!b,
      oB: Function.prototype.call.bind(DataView.prototype.setUint16),
      oC: x0 => x0.screen,
      oD: (o, p) => p in o,
      oE: x0 => x0.identifier,
      oF: x0 => x0.now(),
      oG: x0 => x0.minHeight,
      oH: x0 => x0.document,
      oI: x0 => globalThis.Wakelock.toggle(x0),
      oJ: x0 => x0.firstChild,
      p: () => globalThis.document,
      pB: Function.prototype.call.bind(DataView.prototype.setUint8),
      pC: (string, times) => string.repeat(times),
      pD: (x0,x1) => { x0.textContent = x1 },
      pE: x0 => x0.touches,
      pF: x0 => x0.performance,
      pG: x0 => x0.minWidth,
      pH: (handle) => clearInterval(handle),
      pI: (x0,x1) => x0.appendChild(x1),
      pJ: () => globalThis.window,
      q: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qB: Function.prototype.call.bind(DataView.prototype.setInt8),
      qC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      qD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qE: x0 => x0.pressure,
      qF: x0 => new Uint8Array(x0),
      qG: (x0,x1) => x0.removeProperty(x1),
      qH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      qI: x0 => x0.id,
      qJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      r: (x0,x1) => x0.focus(x1),
      rB: Function.prototype.call.bind(DataView.prototype.getInt8),
      rC: x0 => x0.tabIndex,
      rD: x0 => x0.matches,
      rE: x0 => x0.tiltY,
      rF: (x0,x1,x2) => x0.slice(x1,x2),
      rG: (x0,x1) => x0.add(x1),
      rH: () => Date.now(),
      rI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rJ: (x0,x1) => x0.item(x1),
      s: () => ({}),
      sB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      sC: (x0,x1) => x0.contains(x1),
      sD: (x0,x1) => x0.matchMedia(x1),
      sE: x0 => x0.tiltX,
      sF: (x0,x1) => x0.decode(x1),
      sG: x0 => x0.data,
      sH: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      sI: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      sJ: () => new FileReader(),
      t: (o, p, v) => o[p] = v,
      tB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      tC: x0 => x0.activeElement,
      tD: x0 => x0.matches,
      tE: x0 => x0.pointerType,
      tF: (x0,x1) => x0.adoptText(x1),
      tG: (x0,x1) => x0.removeAttribute(x1),
      tH: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      tI: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      tJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      u: () => [],
      uB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      uC: x0 => x0.parentNode,
      uD: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      uE: x0 => x0.pointerId,
      uF: x0 => x0.first(),
      uG: (x0,x1) => { x0.value = x1 },
      uH: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      uI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      v: (a, i) => a.push(i),
      vB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      vC: x0 => x0.tagName,
      vD: f => f.dartFunction,
      vE: x0 => x0.getCoalescedEvents(),
      vF: x0 => x0.next(),
      vG: (x0,x1) => { x0.value = x1 },
      vH: x0 => new WeakRef(x0),
      vI: (x0,x1) => x0.createElement(x1),
      vJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      w: x0 => new Int8Array(x0),
      wB: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      wC: x0 => x0.target,
      wD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wE: s => s.trimLeft(),
      wF: x0 => x0.current(),
      wG: x0 => x0.value,
      wH: x0 => x0.deref(),
      wI: (x0,x1) => { x0.id = x1 },
      wJ: x0 => x0.result,
      x: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      xB: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.clientY,
      xD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      xE: s => s.toUpperCase(),
      xF: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      xG: x0 => x0.selectionDirection,
      xH: () => globalThis.WeakRef,
      xI: (x0,x1) => { x0.src = x1 },
      xJ: x0 => globalThis.URL.createObjectURL(x0),
      y: x0 => new Uint8Array(x0),
      yB: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.clientX,
      yD: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      yE: (x0,x1) => x0.test(x1),
      yF: x0 => x0.v8BreakIterator,
      yG: x0 => x0.selectionStart,
      yH: (a, i) => a.splice(i, 1),
      yI: (x0,x1) => { x0.async = x1 },
      yJ: x0 => x0.name,
      z: x0 => new Uint8ClampedArray(x0),
      zB: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      zC: (x0,x1,x2) => x0.addEventListener(x1,x2),
      zD: (o, i) => o[i],
      zE: (x0,x1) => x0[x1],
      zF: () => globalThis.Intl,
      zG: x0 => x0.selectionEnd,
      zH: a => a.pop(),
      zI: (x0,x1) => { x0.charset = x1 },
      zJ: x0 => x0.size,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
