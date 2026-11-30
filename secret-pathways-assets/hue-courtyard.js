/* Local procedural landscape. Coordinates are metres in the existing scene.
   The road is solid ground between two independent excavated square basins. */
(() => {
  'use strict';
  const plan = Object.freeze({ size:30, centers:[-24,24], z:-3.7, waterY:-.38, bottomY:-1.9, treeZ:-20.8, treesPerSide:7 });

  function groundGeometry(T) {
    const shape = new T.Shape();
    shape.moveTo(-160,-160);shape.lineTo(160,-160);shape.lineTo(160,200);shape.lineTo(-160,200);shape.closePath();
    const half=plan.size/2+.28;
    plan.centers.forEach(x=>{
      const p=new T.Path(),y=-plan.z;
      p.moveTo(x-half,y-half);p.lineTo(x-half,y+half);p.lineTo(x+half,y+half);p.lineTo(x+half,y-half);p.closePath();shape.holes.push(p);
    });
    const geo=new T.ShapeGeometry(shape),pos=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getX(i)+160)/320,(pos.getY(i)+160)/360);
    return geo;
  }

  // UVs in metres keep the same 70 × 35 cm masonry courses on wide walls,
  // thin gate piers and returns. Box-local UVs previously squeezed 32 blocks
  // across a narrow jamb, producing vertical stripes instead of stone.
  function masonryUV(geo,scale=5.6) {
    const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));
      uv.setXY(i,(ny>.6?x:nx>.6?z:x)/scale,(ny>.6?z:y)/(scale*.5));
    }
    uv.needsUpdate=true;return geo;
  }

  // Localized damp, mineral variation and runoff: world-space, not uniform speckle.
  function ageStoneMaterial(material,{baseY=0,topY=5.3}={}) {
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 masonryWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vec4 masonryP=vec4(position,1.);\n #ifdef USE_INSTANCING\n masonryP=instanceMatrix*masonryP;\n #endif\n masonryWorld=(modelMatrix*masonryP).xyz;');
      shader.fragmentShader=`varying vec3 masonryWorld;
      float stoneNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
      `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 stoneUV=vec2(masonryWorld.x+masonryWorld.z*.73,masonryWorld.y);
      float mineral=stoneNoise(stoneUV*.31)*.65+stoneNoise(stoneUV*1.17)*.35;
      float foot=1.-smoothstep(${(baseY+.10).toFixed(2)},${(baseY+1.5).toFixed(2)},masonryWorld.y);
      float runoff=stoneNoise(vec2(stoneUV.x*2.8,stoneUV.y*.23));
      float ledge=(1.-smoothstep(.0,.65,${topY.toFixed(2)}-masonryWorld.y))*smoothstep(${(topY-.8).toFixed(2)},${topY.toFixed(2)},masonryWorld.y);
      diffuseColor.rgb*=mix(.78,1.12,mineral)*(1.-foot*(.24+runoff*.17))*(1.-ledge*runoff*.22);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.76,.85,.67),foot*runoff*.25);
      `);
    };
    material.customProgramCacheKey=()=>`aged-masonry-${baseY}-${topY}`;return material;
  }

  function skyMaterial(T) {
    return new T.MeshBasicMaterial({color:0x6c6271,side:T.BackSide,depthWrite:false,fog:false});
  }
  // The same HDR sky, log-encoded losslessly in WebP instead of a 23 MB RGBE file.
  // Values are scene-linear after decoding; ACES/sRGB still runs once in the final composite.
  async function skyTexture(T,url,timeout) {
    const controller=new AbortController();let timer,expired=false;
    const task=(async()=>{
      const response=await fetch(url,{signal:controller.signal});
      if(!response.ok)throw new Error('Sky HTTP '+response.status);
      const bitmap=await createImageBitmap(await response.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});
      if(expired){bitmap.close();throw new Error('Sky decode expired');}
      const texture=new T.Texture(bitmap);texture.flipY=false;texture.encoding=T.LinearEncoding;texture.wrapS=T.RepeatWrapping;texture.needsUpdate=true;return texture;
    })();
    try{return await Promise.race([task,new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;controller.abort();reject(new Error('Sky timeout'));},timeout);})]);}
    finally{clearTimeout(timer);}
  }
  function setSky(T,sky,texture){
    const old=sky.material;
    sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,toneMapped:true,
      uniforms:{skyMap:{value:texture},skyYaw:{value:.44}},
      vertexShader:'varying vec3 skyDirection;void main(){skyDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`precision highp float;uniform sampler2D skyMap;uniform float skyYaw;varying vec3 skyDirection;
      void main(){vec3 d=normalize(skyDirection);vec2 uv=vec2(fract(atan(d.z,d.x)/6.28318530718+.5+skyYaw),asin(clamp(d.y,-1.,1.))/3.14159265359+.5);
      vec3 photo=exp2(texture2D(skyMap,uv).rgb*3.)-1.;
      vec3 horizon=vec3(.31,.155,.105);float haze=smoothstep(.02,.16,d.y);
      gl_FragColor=vec4(mix(horizon,photo,haze),1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`});
    if(old.uniforms?.skyMap){const previous=old.uniforms.skyMap.value;previous.image?.close?.();previous.dispose();}
    old.dispose();sky.userData.source='The Sky Is On Fire — Greg Zaal / Poly Haven, CC0';
  }
  async function loadSky({THREE:T,sky}) {
    try{const texture=await skyTexture(T,'secret-pathways-assets/environment/hue-dusk-log-1k-v1.webp',4500);setSky(T,sky,texture);sky.userData.quality='1k';return texture;}
    catch(error){sky.userData.quality='fallback';console.warn('[hue] Initial sky unavailable; keeping the usable scene fallback.',error.name);return null;}
  }
  async function upgradeSky({THREE:T,sky,LOW}) {
    try{const quality=LOW?'2k':'4k',texture=await skyTexture(T,'secret-pathways-assets/environment/hue-dusk-log-'+quality+'-v1.webp',12000);setSky(T,sky,texture);sky.userData.quality=quality;}
    catch(error){console.warn('[hue] Sky detail unavailable; keeping the initial sky.',error.name);}
  }

  function build({THREE:T,scene,renderer,surface,stoneSet,cvs,tx,mulberry32,normalFromHeight,LOW,key}) {
    const group=new T.Group();group.name='hue-square-pond-courtyard';scene.add(group);
    const stone=surface(stoneSet,[1,1],{color:0x969080,normal:.45,roughness:.95});
    const trim=surface(stoneSet,[1,1],{color:0xaaa28e,normal:.35,roughness:.93});
    const basin=surface(stoneSet,[2,2],{color:0x526762,normal:.55,roughness:.98});
    ageStoneMaterial(stone,{baseY:-.6,topY:1.2});ageStoneMaterial(trim,{baseY:-.6,topY:1.2});
    const masonry=[],rails=[],ornaments=[],wood=[];
    const box=(arr,w,h,d,x,y,z)=>arr.push(new T.BoxGeometry(w,h,d).translate(x,y,z));
    function batch(geos,mat,name){
      if(!geos.length)return null;
      // Merge only indexed, same-layout primitives; keep GPU draws bounded.
      const positions=[],normals=[],uvs=[],indices=[];let offset=0;
      geos.forEach(g=>{positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);uvs.push(...g.attributes.uv.array);for(const i of g.index.array)indices.push(i+offset);offset+=g.attributes.position.count;g.dispose();});
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeBoundingSphere();if(mat===stone||mat===trim||mat===basin)masonryUV(geo);
      const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);return mesh;
    }
    const posts=[],poolBoxes=[],treeRoots=[];
    const half=plan.size/2,railHalf=half+.37;
    plan.centers.forEach(cx=>{
      const z=plan.z;
      // A floor at -1.9m, and four vertical inner faces down from the stone lip.
      const bottom=new T.Mesh(new T.BoxGeometry(plan.size+.7,.20,plan.size+.7),basin);bottom.position.set(cx,plan.bottomY-.10,z);bottom.receiveShadow=true;group.add(bottom);
      [-1,1].forEach(s=>{
        box(masonry,plan.size+1.3,1.98,.46,cx,-.89,z+s*(half+.16));
        box(masonry,.46,1.98,plan.size+.40,cx+s*(half+.16),-.89,z);
        box(masonry,plan.size+1.30,.24,.68,cx,.10,z+s*railHalf);
        box(masonry,.68,.24,plan.size+1.30,cx+s*railHalf,.10,z);
      });
      const corners=[[-railHalf,-railHalf],[railHalf,-railHalf],[railHalf,railHalf],[-railHalf,railHalf]];
      corners.forEach((a,edge)=>{
        const b=corners[(edge+1)%4],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),N=10;
        const along=new T.Vector3(dx/length,0,dz/length),center=new T.Vector3(cx+(a[0]+b[0])/2,0,z+(a[1]+b[1])/2),horizontal=Math.abs(dx)>0;
        const beam=(arr,len,height,depth,offset,y)=>box(arr,horizontal?len:depth,height,horizontal?depth:len,center.x+along.x*offset,y,center.z+along.z*offset);
        // Continuous, weight-bearing stone plinth and projecting cornice.
        // Every corner shares a post and the full perimeter meets the coping.
        beam(masonry,length+.12,.24,.42,0,.34);
        beam(rails,length+.14,.09,.46,0,.495);
        beam(rails,length+.16,.16,.34,0,.98);
        beam(rails,length+.20,.065,.42,0,1.0925);
        for(let i=0;i<N;i++){
          const p=new T.Vector3(cx+a[0]+dx*i/N,0,z+a[1]+dz*i/N);posts.push(p);
          const mid=-length/2+length*(i+.5)/N,span=length/N-.43;
          // Recessed rectangular panel with three open key-fret roundels.
          // All bars have actual depth and cast small shadows on the plinth.
          [-1,1].forEach(side=>beam(ornaments,.085,.39,.18,mid+side*(span/2-.043),.73));
          beam(ornaments,span,.07,.18,mid,.565);beam(ornaments,span,.07,.18,mid,.895);
          for(const offset of[-.82,0,.82]){
            const c=mid+offset,w=.54,h=.27,t=.065;
            beam(ornaments,w,t,.20,c,.73-h/2);beam(ornaments,w,t,.20,c,.73+h/2);
            [-1,1].forEach(side=>beam(ornaments,t,h,.20,c+side*(w/2-t/2),.73));
          }
          // Short orthogonal links make a stone fret, never a thin X lattice.
          for(const offset of[-1.20,-.41,.41,1.20])beam(ornaments,.28,.07,.17,mid+offset,.73);
        }
      });
      poolBoxes.push({x:cx,z,size:plan.size,waterY:plan.waterY,bottomY:plan.bottomY,railTop:1.20});
    });
    batch(masonry,stone,'continuous-stone-pool-banks');batch(rails,trim,'four-sided-low-balustrades');batch(ornaments,trim,'open-carved-stone-panels');
    const matrix=new T.Matrix4(),postParts=[];
    box(postParts,.53,.16,.53,0,.30,0);box(postParts,.43,.08,.43,0,.42,0);
    const shaft=new T.CylinderGeometry(.18*Math.SQRT2,.205*Math.SQRT2,.55,4,1).rotateY(Math.PI/4).translate(0,.735,0);postParts.push(shaft);
    box(postParts,.45,.09,.45,0,1.055,0);
    const cap=new T.CylinderGeometry(.21*Math.SQRT2,.265*Math.SQRT2,.10,4,1).rotateY(Math.PI/4).translate(0,1.15,0);postParts.push(cap);
    // Reuse the batched, profiled pier as one instanced mesh: square foot,
    // tapered shaft, neck, cornice and bevelled cap are a single solid object.
    const postTemplate=batch(postParts,trim,'pier-profile-template');group.remove(postTemplate);
    const postGeo=postTemplate.geometry,piers=new T.InstancedMesh(postGeo,trim,posts.length),pierColor=new T.Color();
    posts.forEach((p,i)=>{matrix.makeTranslation(p.x,0,p.z);piers.setMatrixAt(i,matrix);const shade=.91+(i*17%13)/100;pierColor.setRGB(shade,shade,shade);piers.setColorAt(i,pierColor);});
    piers.name='square-stone-posts';piers.castShadow=piers.receiveShadow=true;piers.frustumCulled=false;group.add(piers);

    // Four crown habits, each built as overlapping three-dimensional branch
    // clusters. Flowers occupy entire branch tips rather than random pixels.
    const barkCanvas=cvs(256,512),bx=barkCanvas.getContext('2d'),bump=cvs(256,512),bh=bump.getContext('2d'),br=mulberry32(902);
    bx.fillStyle='#69594b';bx.fillRect(0,0,256,512);bh.fillStyle='#888';bh.fillRect(0,0,256,512);
    for(let i=0;i<170;i++){
      const x=br()*256,w=1+br()*3,a=br()*.25;
      bx.strokeStyle=`rgba(24,21,17,${a})`;bh.strokeStyle=`rgba(18,18,18,${a*2})`;bx.lineWidth=bh.lineWidth=w;
      for(const ctx of[bx,bh]){ctx.beginPath();ctx.moveTo(x,-10);for(let y=0;y<540;y+=24)ctx.lineTo(x+Math.sin(y*.025+i)*4,y);ctx.stroke();}
    }
    const bark=surface({map:barkCanvas,normal:normalFromHeight(bump,.7)},[1,2],{color:0xd3c3a9,normal:.6,roughness:.96,metalness:0});
    const leaves=[],flowers=[],up=new T.Vector3(0,1,0),materialClocks=[];
    function branch(a,b,r0,r1){
      const geo=new T.CylinderGeometry(r1,r0,a.distanceTo(b),8,1);
      geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize()));geo.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);wood.push(geo);
    }
    function foliageCard(list,p,size,seed,outer,normal){
      list.push({p,normal,roll:seed()*6.283,rotation:new T.Euler((seed()-.5)*2.3,seed()*Math.PI*2,(seed()-.5)*1.7),scale:size*(.82+seed()*.32),shade:.58+outer*.35+seed()*.09});
    }
    const variants=[{w:1.95,h:1.25,lean:-.22},{w:2.14,h:1.0,lean:.21},{w:1.82,h:1.45,lean:.12},{w:2.10,h:1.23,lean:-.14}];
    for(const side of[-1,1])for(let i=0;i<plan.treesPerSide;i++){
      const id=(i+(side<0?1:3))%4,v=variants[id],seed=mulberry32(1201+i*71+(side+1)*319),x=side*(11.5+i*4.3),z=plan.treeZ;
      const scale=.93+seed()*.12,height=3.45+seed()*.75,turn=(seed()-.5)*.65,root=new T.Vector3(x,0,z),bend=new T.Vector3(x+v.lean*.45,.85,z+.10),fork=new T.Vector3(x+v.lean,1.75,z-.06);
      branch(root,bend,.24*scale,.18*scale);branch(bend,fork,.18*scale,.13*scale);
      // Visible root buttresses and offset leaders keep the trunks substantial.
      for(let j=0;j<4;j++){const a=j*1.57+turn;branch(new T.Vector3(x+Math.cos(a)*.38,.035,z+Math.sin(a)*.29),bend,.075,.11);}
      const leaders=[];
      for(let j=0;j<3;j++){
        const a=j*2.094+turn,leader=new T.Vector3(x+Math.cos(a)*.54+v.lean,2.65+(j===id%3?.35:0),z+Math.sin(a)*.30);
        branch(fork,leader,.11,.075);leaders.push(leader);
      }
      treeRoots.push({x,z,height:5.20,radius:3.1,variant:id});
      for(let j=0;j<15;j++){
        const a=j*2.39996+turn,r=j===0?.1:Math.sqrt((j-.4)/15),edge=r;
        const crownY=height-.95+(1-r)*v.h*1.1+(seed()-.5)*.55;
        const tip=new T.Vector3(x+Math.cos(a)*r*v.w*scale+v.lean*.4,crownY,z+Math.sin(a)*r*1.03);
        const elbow=leaders[j%3].clone().lerp(tip,.58);elbow.y-=.15;
        branch(leaders[j%3],elbow,.058,.035);branch(elbow,tip,.035,.012);
        const bloom=(j+id*2+i)%4===0 || (id===2&&j===7),count=LOW?10:18;
        for(let k=0;k<count;k++){
          const theta=seed()*6.283,rr=Math.cbrt(seed()),yy=(seed()-.5)*1.0;
          const p=tip.clone().add(new T.Vector3(Math.cos(theta)*rr*.75,yy,Math.sin(theta)*rr*.39));
          // The back of every canopy stays clear of the projecting stone wing.
          p.z=Math.max(z-1.15,Math.min(z+1.15,p.z));p.y=Math.min(height+.40,p.y);if(i===0)p.x=Math.max(x-2.05,Math.min(x+2.05,p.x));
          const normal=p.clone().sub(tip);normal.z*=1.8;normal.y=normal.y*1.5+.26;normal.normalize();
          foliageCard(leaves,p,.92+seed()*.42,seed,.40+edge*.50,normal);
          if(bloom&&k%2===0){const bloomP=p.clone();bloomP.y+=.10;foliageCard(flowers,bloomP,1.03+seed()*.34,seed,.45+edge*.45,normal);}
        }
      }
    }
    batch(wood,bark,'fourteen-branching-tree-trunks');
    function crownTexture(flower){
      const c=cvs(256,256),ctx=c.getContext('2d'),r=mulberry32(flower?481:482);
      // Leaf sprays overlap in coherent fronds; their transparent edges remain
      // visible up close while the many fronds form a dense crown from the rig.
      for(let j=0;j<(flower?24:15);j++){
        const a=r()*6.283,rr=Math.sqrt(r()),cx=128+Math.cos(a)*rr*83,cy=128+Math.sin(a)*rr*83;
        ctx.save();ctx.translate(cx,cy);ctx.rotate(r()*6.283);
        if(!flower){
          ctx.strokeStyle='#394431';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(0,22);ctx.lineTo(0,-22);ctx.stroke();
          for(let q=-2;q<=2;q++)for(const side of[-1,1]){
            const px=side*(7+r()*4),py=q*8,sz=7+r()*5;
            ctx.save();ctx.translate(px,py);ctx.rotate(side*.65);const g=ctx.createLinearGradient(-5,0,5,0);g.addColorStop(0,'#435238');g.addColorStop(.52,'#83905b');g.addColorStop(1,'#53663e');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,4.2,sz,0,0,6.283);ctx.fill();ctx.restore();
          }
        }else{
          for(let q=0;q<18;q++){
            const ay=r()*6.283,rad=Math.sqrt(r())*17,px=Math.cos(ay)*rad,py=Math.sin(ay)*rad,sz=2.1+r()*2.0;
            ctx.fillStyle=['#b08aaa','#8a5d8a','#c29bb6','#795578'][Math.floor(r()*4)];
            for(let petal=0;petal<5;petal++){const aa=petal*1.2566;ctx.beginPath();ctx.ellipse(px+Math.cos(aa)*sz*.60,py+Math.sin(aa)*sz*.60,sz,sz*.64,aa,0,6.283);ctx.fill();}
          }
        }
        ctx.restore();
      }
      return c;
    }
    const leafMat=new T.MeshStandardMaterial({map:tx(crownTexture(false)),color:0x829280,alphaTest:.30,side:T.DoubleSide,roughness:.95,metalness:0});
    const bloomMat=new T.MeshStandardMaterial({map:tx(crownTexture(true)),color:0xb2a0b4,alphaTest:.30,side:T.DoubleSide,roughness:.94,metalness:0});
    for(const mat of[leafMat,bloomMat])mat.onBeforeCompile=shader=>{
      shader.uniforms.courtTime={value:0};materialClocks.push(shader.uniforms.courtTime);
      shader.vertexShader='uniform float courtTime;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=sin(courtTime*.75+instanceMatrix[3].x*1.3+instanceMatrix[3].z)*.022;');
    };
    function foliage(list,mat,name,parent,stride){
      const cards=list.filter((_,i)=>i%stride===0),geo=new T.PlaneGeometry(1,1,2,2),pos=geo.attributes.position;
      for(let i=0;i<pos.count;i++){const xx=pos.getX(i),yy=pos.getY(i);pos.setZ(i,.16*(1.-xx*xx*4.)*(1.-yy*yy*4.));}geo.computeVertexNormals();
      const inst=new T.InstancedMesh(geo,mat,cards.length),q=new T.Quaternion(),s=new T.Vector3(),color=new T.Color();
      cards.forEach((v,i)=>{q.setFromUnitVectors(new T.Vector3(0,0,1),v.normal);q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),v.roll));const densityBoost=stride>1?1.15:1;s.setScalar(v.scale*densityBoost);matrix.compose(v.p,q,s);inst.setMatrixAt(i,matrix);color.setRGB(v.shade,v.shade,v.shade);inst.setColorAt(i,color);});
      inst.name=name;inst.instanceMatrix.needsUpdate=true;inst.castShadow=inst.receiveShadow=true;inst.frustumCulled=false;parent.add(inst);
    }
    const crownLOD=new T.LOD(),nearCrowns=new T.Group(),farCrowns=new T.Group();
    foliage(leaves,leafMat,'volumetric-green-canopies',nearCrowns,1);foliage(flowers,bloomMat,'clustered-purple-blossoms',nearCrowns,1);
    foliage(leaves,leafMat,'distant-green-canopies',farCrowns,2);foliage(flowers,bloomMat,'distant-purple-blossoms',farCrowns,2);
    crownLOD.addLevel(nearCrowns,0);crownLOD.addLevel(farCrowns,95);group.add(crownLOD);

    // Scene-linear HDR planar reflection. One capture serves the two separate,
    // coplanar basins; neither tone mapping nor sRGB encoding happens here.
    const reflection=new T.WebGLRenderTarget(16,16,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.HalfFloatType,depthBuffer:true});
    reflection.texture.generateMipmaps=false;reflection.texture.encoding=T.LinearEncoding;
    const mirror=new T.PerspectiveCamera(),textureMatrix=new T.Matrix4(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
    const sunDirection=key.position.clone().sub(key.target.position).normalize();
    const uniforms={reflectionMap:{value:reflection.texture},textureMatrix:{value:textureMatrix},time:{value:0},eye:{value:new T.Vector3()},texel:{value:new T.Vector2(1/512,1/768)},sunDirection:{value:sunDirection},sunColor:{value:key.color.clone()},fogColor:{value:scene.fog.color.clone()},fogDensity:{value:scene.fog.density}};
    const water=new T.ShaderMaterial({uniforms,depthWrite:true,side:T.FrontSide,
      vertexShader:`uniform mat4 textureMatrix;varying vec3 worldP;varying vec2 waterUv;void main(){vec4 wp=modelMatrix*vec4(position,1.);worldP=wp.xyz;waterUv=uv;gl_Position=projectionMatrix*viewMatrix*wp;}`,
      fragmentShader:`precision highp float;uniform sampler2D reflectionMap;uniform mat4 textureMatrix;uniform float time,fogDensity;uniform vec2 texel;uniform vec3 eye,sunDirection,sunColor,fogColor;varying vec3 worldP;varying vec2 waterUv;
      void main(){vec2 p=worldP.xz;
      float a=dot(p,vec2(.87,.31))*.94+time*.32,b=dot(p,vec2(-.28,.91))*1.73-time*.21;
      vec2 slope=vec2(cos(a)*.0052+cos(b)*-.0018,cos(a)*.0019+cos(b)*.0054);
      vec3 n=normalize(vec3(-slope.x,1.,-slope.y)),v=normalize(eye-worldP);
      // Perturb a point in world metres before projecting it. A fixed screen-UV
      // wobble used to shred distant tree reflections into disconnected strips.
      vec4 projected=textureMatrix*vec4(worldP+vec3(slope.x*4.0,0.,slope.y*4.0),1.);
      vec2 uv=clamp(projected.xy/projected.w,texel*.75,vec2(1.)-texel*.75);
      vec3 reflected=texture2D(reflectionMap,uv).rgb*.80;
      reflected+=(texture2D(reflectionMap,uv+vec2(texel.x*.65,0.)).rgb+texture2D(reflectionMap,uv-vec2(texel.x*.65,0.)).rgb)*.10;
      float schlick=.02+.98*pow(1.-max(dot(v,n),0.),5.);
      float edge=min(min(waterUv.x,1.-waterUv.x),min(waterUv.y,1.-waterUv.y));
      vec3 jade=vec3(.009,.030,.023)*(.80+.20*smoothstep(0.,.035,edge));
      vec3 col=mix(jade,reflected*vec3(.82,.91,.86),.12+.43*schlick);
      float glint=pow(max(dot(n,normalize(v+sunDirection)),0.),180.);col+=sunColor*glint*.035;
      col+=jade*(sin(a)+sin(b))*.025;
      float fog=1.-exp(-fogDensity*fogDensity*dot(eye-worldP,eye-worldP));
      gl_FragColor=vec4(mix(col,fogColor,fog),1.);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      }`});
    const waters=[];
    plan.centers.forEach(cx=>{const mesh=new T.Mesh(new T.PlaneGeometry(plan.size,plan.size),water);mesh.rotation.x=-Math.PI/2;mesh.position.set(cx,plan.waterY,plan.z);mesh.name=cx<0?'west-square-pond-water':'east-square-pond-water';mesh.renderOrder=3;group.add(mesh);waters.push(mesh);});
    // Wet inner-face stone just above the water, contiguous at all four corners.
    const wet=surface(stoneSet,[1,1],{color:0x515b50,normal:.35,roughness:.98,metalness:0}),wetEdges=[];
    plan.centers.forEach(cx=>[-1,1].forEach(s=>{
      box(wetEdges,plan.size-.10,.10,.045,cx,plan.waterY+.025,plan.z+s*(half-.075));
      box(wetEdges,.045,.10,plan.size-.10,cx+s*(half-.075),plan.waterY+.025,plan.z);
    }));
    const wetMesh=batch(wetEdges,wet,'continuous-wet-waterline');masonryUV(wetMesh.geometry);
    const clip=new T.Plane(),q=new T.Vector4(),clip4=new T.Vector4(),target=new T.Vector3(),direction=new T.Vector3(),frustum=new T.Frustum(),projection=new T.Matrix4();
    const lastEye=new T.Vector3(Infinity,Infinity,Infinity),lastRotation=new T.Quaternion();let lastTime=-10,lastFov=0;
    const stats={reflectionRenders:0,sourceSpace:'linear HDR',toneMapsInCapture:0};
    function renderReflection(camera,frame){
      uniforms.eye.value.copy(camera.position);
      const H=LOW?640:800,W=Math.round(H*camera.aspect),scale=Math.min(1,1280/W),rw=Math.max(64,Math.round(W*scale)),rh=Math.max(64,Math.round(H*scale));
      const resized=reflection.width!==rw||reflection.height!==rh;
      if(resized){reflection.setSize(rw,rh);uniforms.texel.value.set(1/rw,1/rh);}
      const force=resized||frame<=1,moved=lastEye.distanceToSquared(camera.position)>.0004||1-Math.abs(lastRotation.dot(camera.quaternion))>.000001||Math.abs(camera.fov-lastFov)>.001;
      if(!force&&frame%(LOW?3:2)!==0)return;
      if(!force&&!moved&&uniforms.time.value-lastTime<(LOW?.33:.22))return;
      camera.updateMatrixWorld();projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projection);waters.forEach(m=>m.updateWorldMatrix(true,false));
      if(!waters.some(m=>frustum.intersectsObject(m)))return;
      mirror.copy(camera,false);mirror.layers.set(0);mirror.position.copy(camera.position);mirror.position.y=2*plan.waterY-camera.position.y;
      camera.getWorldDirection(direction);target.copy(camera.position).add(direction);target.y=2*plan.waterY-target.y;mirror.up.set(0,-1,0);mirror.lookAt(target);mirror.updateMatrixWorld();mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();mirror.projectionMatrix.copy(camera.projectionMatrix);
      textureMatrix.copy(bias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
      clip.set(new T.Vector3(0,1,0),-plan.waterY).applyMatrix4(mirror.matrixWorldInverse);clip4.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);
      const pe=mirror.projectionMatrix.elements;q.set((Math.sign(clip4.x)+pe[8])/pe[0],(Math.sign(clip4.y)+pe[9])/pe[5],-1,(1+pe[10])/pe[14]);
      const denominator=clip4.dot(q);if(Math.abs(denominator)<.000001)return;
      clip4.multiplyScalar(2/denominator);pe[2]=clip4.x;pe[6]=clip4.y;pe[10]=clip4.z+1-.001;pe[14]=clip4.w;mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
      const oldTarget=renderer.getRenderTarget(),oldShadow=renderer.shadowMap.autoUpdate,oldTone=renderer.toneMapping;
      waters.forEach(m=>m.visible=false);renderer.shadowMap.autoUpdate=false;renderer.toneMapping=T.NoToneMapping;
      try{renderer.setRenderTarget(reflection);renderer.clear();renderer.render(scene,mirror);stats.reflectionRenders++;lastEye.copy(camera.position);lastRotation.copy(camera.quaternion);lastFov=camera.fov;lastTime=uniforms.time.value;}
      finally{waters.forEach(m=>m.visible=true);renderer.setRenderTarget(oldTarget);renderer.shadowMap.autoUpdate=oldShadow;renderer.toneMapping=oldTone;}
    }
    return {group,ponds:poolBoxes,trees:treeRoots,reflection,reflectionCamera:mirror,stats,waters,renderReflection,update(time){uniforms.time.value=time;materialClocks.forEach(u=>u.value=time);},plan};

  }
  window.HueCourtyard={plan,groundGeometry,masonryUV,skyMaterial,loadSky,upgradeSky,ageStoneMaterial,build};
})();
