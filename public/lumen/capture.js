/* Canvas-only exports. Game recordings are kept in memory until the file is saved. */
(() => {
  'use strict';

  const limit = 30_000;
  const formats = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm',
    'video/mp4;codecs=avc1.42E01E', 'video/mp4'];

  function filename(name, suffix, extension) {
    const cleaned = String(name || '我的游戏').trim()
      .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-').replace(/^[. ]+|[. ]+$/g, '').slice(0, 75);
    const now = new Date();
    const pad = number => String(number).padStart(2, '0');
    const stamp = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' +
      pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());
    return (cleaned || '我的游戏') + '-' + suffix + '-' + stamp + '.' + extension;
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = name; link.href = url; link.hidden = true;
    try {
      document.body.appendChild(link);
      link.click();
    } finally {
      link.remove();
      // Allow the browser download manager to acquire the blob before releasing it.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }
  }

  function checkCanvas(canvas) {
    if (!canvas || !canvas.width || !canvas.height) throw new Error('请先打开有画面的游戏场景。');
  }

  function readableError(error, message) {
    if (error?.name === 'SecurityError') return new Error('浏览器阻止了导出。请使用同源或允许跨域的场景素材。');
    return new Error(message);
  }

  async function snapshot(canvas, name) {
    checkCanvas(canvas);
    let image;
    try {
      image = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob?.size ? resolve(blob) : reject(new Error()), 'image/png');
      });
    } catch (error) { throw readableError(error, '截图生成失败，请重新打开场景后重试。'); }
    try { download(image, filename(name, '画面', 'png')); }
    catch (error) { throw readableError(error, '无法下载截图，请检查浏览器下载权限。'); }
  }

  function canRecord() {
    return typeof window.MediaRecorder === 'function' &&
      typeof window.HTMLCanvasElement?.prototype?.captureStream === 'function';
  }

  function recorderFor(stream) {
    const Recorder = window.MediaRecorder;
    const allowed = typeof Recorder.isTypeSupported === 'function'
      ? formats.filter(type => Recorder.isTypeSupported(type)) : [];
    for (const type of [...allowed, null]) {
      try {
        const recorder = type ? new Recorder(stream, {mimeType: type}) : new Recorder(stream);
        recorder.start(500);
        return recorder;
      } catch { /* A browser can advertise a codec that the installed encoder cannot use. */ }
    }
    throw new Error('浏览器无法启动视频编码器。请关闭其他录制任务后重试。');
  }

  function record(canvas, name, {onStop} = {}) {
    checkCanvas(canvas);
    if (!canRecord()) throw new Error('当前浏览器没有画布录屏功能。请使用支持录屏的浏览器打开工作室。');
    let stream;
    try { stream = canvas.captureStream(30); }
    catch (error) { throw readableError(error, '无法读取场景画面，请重新打开场景后重试。'); }
    function releaseTracks() { stream.getTracks().forEach(track => track.stop()); }
    let recorder;
    try {
      if (!stream.getVideoTracks().length) throw new Error('当前场景未提供视频画面。');
      recorder = recorderFor(stream);
    } catch (error) { releaseTracks(); throw error; }

    const chunks = [];
    let done = false, stopping = false, cancelled = false, timer;
    function finish(result) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.removeEventListener('pagehide', cancel);
      recorder.ondataavailable = null; recorder.onerror = null; recorder.onstop = null;
      for (const track of stream.getVideoTracks()) track.removeEventListener('ended', stop);
      releaseTracks();
      chunks.length = 0;
      if (typeof onStop === 'function') onStop(result);
    }
    function stop() {
      if (done || stopping) return;
      stopping = true; clearTimeout(timer);
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch (error) {
        finish({status: 'error', error: readableError(error, '录屏结束失败，请重新录制。')});
      }
    }
    function cancel() {
      if (done) return;
      cancelled = true;
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch { /* Releasing the tracks below also ends a recorder that already disconnected. */ }
      finish({status: 'cancelled'});
    }
    recorder.ondataavailable = event => {
      if (!cancelled && !done && event.data?.size) chunks.push(event.data);
    };
    recorder.onerror = event => {
      const error = readableError(event.error, '录屏过程中编码器中断，请缩小游戏画面后重试。');
      finish({status: 'error', error});
    };
    recorder.onstop = () => {
      if (done || cancelled) return;
      if (!chunks.length) {
        finish({status: 'error', error: new Error('录制时间太短，未生成视频。请试玩片刻后再结束。')});
        return;
      }
      const type = recorder.mimeType || chunks[0].type || 'video/webm';
      const extension = type.includes('mp4') ? 'mp4' : type.includes('matroska') ? 'mkv' : 'webm';
      const file = filename(name, '试玩', extension);
      try { download(new Blob(chunks, {type}), file); }
      catch (error) {
        finish({status: 'error', error: readableError(error, '无法下载录屏，请检查浏览器下载权限。')});
        return;
      }
      finish({status: 'saved', filename: file});
    };
    window.addEventListener('pagehide', cancel);
    for (const track of stream.getVideoTracks()) track.addEventListener('ended', stop);
    timer = setTimeout(stop, limit);
    return {stop, cancel};
  }

  window.LumenCapture = Object.freeze({snapshot, record, canRecord});
})();
