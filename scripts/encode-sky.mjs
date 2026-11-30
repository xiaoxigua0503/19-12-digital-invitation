// Reproduce the same CC0 HDR sky as log-HDR lossless WebP. Requires Python + Pillow.
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url)),context={console,TextDecoder};
vm.runInNewContext(readFileSync(join(root,'secret-pathways-assets/three.min.js'),'utf8'),context);
vm.runInNewContext(readFileSync(join(root,'secret-pathways-assets/vendor/RGBELoader.js'),'utf8'),context);
const bytes=readFileSync(join(root,'secret-pathways-assets/environment/hue-dusk-sky-4k-v1.hdr'));
const sky=new context.THREE.RGBELoader().setDataType(context.THREE.FloatType).parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
const rgb=Buffer.alloc(sky.width*sky.height*3);
for(let i=0,j=0;i<sky.data.length;i+=4)for(let c=0;c<3;c++){
 const encoded=Math.log2(1+sky.data[i+c]*.11)/3;
 if(encoded>1)throw new Error('HDR range exceeds 3 log stops; update encoder and shader together');
 rgb[j++]=Math.round(encoded*255);
}
const temp=mkdtempSync(join(tmpdir(),'hue-log-sky-'));
try{
 writeFileSync(join(temp,'sky.rgb'),rgb);
 execFileSync('python3',['-c',`from PIL import Image
import sys
from pathlib import Path
im=Image.frombytes('RGB',(${sky.width},${sky.height}),Path(sys.argv[1]).read_bytes())
for size in [1024,2048,4096]:
    out=im if size==4096 else im.resize((size,size//2),Image.Resampling.LANCZOS)
    out.save(Path(sys.argv[2])/f'hue-dusk-log-{size//1024}k-v1.webp','WEBP',lossless=True,quality=95,method=6)
`,join(temp,'sky.rgb'),join(root,'secret-pathways-assets/environment')],{stdio:'inherit'});
}finally{rmSync(temp,{recursive:true,force:true});}
