// the camera override is wrapped once per page: replace its unit in the running page
await G("(()=>{const o=camFovY;camFovY=function(a){return window.__camOver?window.__camOver.fov*Math.PI/180/(C117.stage?.lens16||1):o.apply(this,arguments)}})()");log('unit ok');
