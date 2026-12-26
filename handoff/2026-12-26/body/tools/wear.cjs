const S='$S',ME=S+'/bod/join',{spawnSync}=require('child_process');
const r=spawnSync('bash',['-c',`cd ${S}/wBod && bash ${ME}/chain.sh 5 && bash ${ME}/snap.sh && echo COPIED`],{stdio:'inherit'});process.exit(r.status);
