# run.sh name bodyfile : L.js + body to the browser
cd $S/tmpjs/hairlen/mend; cat L.js M.js $2 | bash c.sh $1 ${3:-1050}
