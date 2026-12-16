const fs=require('fs');const dir=process.argv[2];
let app=fs.readFileSync(dir+'/src/app.js','utf8');
const spec=fs.readFileSync(dir+'/_p19/spec2.txt','utf8');
for(const blk of spec.split('@@FIND\n').slice(1)){
  const [f,r]=blk.split('@@REPL\n'); const find=f.replace(/\n$/,''); const repl=r.replace(/\n@@END\n?$/,'');
  const n=app.split(find).length-1; if(n!==1){console.error('FIND count',n,find.slice(0,90));process.exit(1);}
  app=app.replace(find,()=>repl);
}
fs.writeFileSync(dir+'/src/app.js',app);
