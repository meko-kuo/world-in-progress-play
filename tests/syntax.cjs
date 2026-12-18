const fs=require('node:fs'),vm=require('node:vm');for(const path of ['index.html','tests/fixtures/beta1.html']){const html=fs.readFileSync(path,'utf8');for(const s of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(s[1]);}console.log('Syntax OK');
new vm.Script(fs.readFileSync('assets/miniatures.js','utf8'));
