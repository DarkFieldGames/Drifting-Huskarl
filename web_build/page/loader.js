// Keep load failures and parent readiness outside the unmodified love.js vendor.
(() => {
  const spinner = document.getElementById('spinner');
  const retry = document.querySelector('footer button');
  const gameRoot = new URL('./', document.baseURI);
  let failed = false;
  let ready = false;
  const notify = type => parent.postMessage({type}, location.origin);
  const isGameResource = value => {
    try {
      const url = new URL(value, document.baseURI);
      return url.origin === gameRoot.origin && url.pathname.startsWith(gameRoot.pathname);
    } catch { return false; }
  };
  const fail = () => {
    if (!failed) {
      failed = true;
      clearTimeout(timeout);
      notify('dfg-game-error');
    }
    if (spinner.className !== 'error') spinner.className = 'error';
    const message = 'Drifting Huskarl could not load. Check your connection, then click Retry.';
    if (spinner.textContent !== message) spinner.textContent = message;
    retry.textContent = 'Retry';
  };
  const timeout = setTimeout(fail, 45000);
  new MutationObserver(() => {
    if (failed || spinner.className === 'error') return fail();
    if (!ready && window.dfgCanvasReady && spinner.className === '') {
      ready = true;
      clearTimeout(timeout);
      notify('dfg-game-ready');
    }
  }).observe(spinner, {attributes:true, attributeFilter:['class'], childList:true});

  const fetchResource = window.fetch.bind(window);
  window.fetch = async (...args) => {
    const resource = args[0] instanceof Request ? args[0].url : args[0];
    if (!isGameResource(resource)) return fetchResource(...args);
    try {
      const response = await fetchResource(...args);
      if (!response.ok) throw new Error('Game resource request failed: ' + response.status);
      return response;
    } catch (error) {
      fail();
      // The vendor omits a fetch-rejection handler. Keep the rejection while
      // identifying it for the page's actionable load-error presentation.
      error.dfgLoadFailure = true;
      throw error;
    }
  };
  addEventListener('error', event => {
    if (event.target instanceof HTMLScriptElement && isGameResource(event.target.src)) fail();
    else if (!ready && event instanceof ErrorEvent) fail();
  }, true);
  addEventListener('unhandledrejection', event => {
    if (event.reason?.dfgLoadFailure) {
      event.preventDefault();
      fail();
    } else if (!ready) fail();
  });
})();
