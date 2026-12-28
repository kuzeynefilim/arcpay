document.querySelector("a.brand").onclick=e=>{if(!location.search){e.preventDefault();history.replaceState(null,"",location.pathname);scrollTo(0,0)}};
