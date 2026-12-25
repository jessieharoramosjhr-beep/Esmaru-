// my place in the queue runs the first half of the lab
const {spawnSync}=require('child_process');const S='/tmp/claude-0/s/205418869059/scratchpad/';
const r=spawnSync('node',['/home/user/Esmaru-/tests/mateo-model.cjs','lab'],{stdio:'inherit',env:Object.assign({},process.env,{ROWS:'1,2,3,4',GAME:S+'crew/mateo-game/game',OUT:S+'team/mateo-game/pics',MAX_MS:'680000'})});process.exit(r.status);
