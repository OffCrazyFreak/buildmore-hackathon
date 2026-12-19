// Bundles the Spoj scene and serves the terrain textures as cacheable files instead of base64 strings.
import {build} from '/home/jj/Desktop/Kormilo/node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/lib/main.js'
import {createHash} from 'node:crypto'
import {readFile,writeFile,readdir,unlink} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const root=path.dirname(fileURLToPath(import.meta.url))
const assets=path.join(root,'assets')

// The 2D map already serves the same city texture as zagreb.webp (spoj/assets.py), so both share one download.
const sharedNames={texture:'zagreb.webp'}

async function writeTexture(name,base64){
 const bytes=Buffer.from(base64,'base64')
 const file=sharedNames[name]||`terrain-${name}-${createHash('sha256').update(bytes).digest('hex').slice(0,10)}.webp`
 await writeFile(path.join(assets,file),bytes)
 return 'assets/'+file
}

const textureFiles={
 name:'texture-files',
 setup(bundle){
  bundle.onLoad({filter:/tlocrt[\\/]data\.js$/},async({path:file})=>{
   for(const old of await readdir(assets))if(old.startsWith('terrain-'))await unlink(path.join(assets,old))
   let source=await readFile(file,'utf8')
   for(const name of ['texture','detail']){
    const pattern=new RegExp(`export const ${name}="data:image/webp;base64,([^"]+)"`)
    const [,base64]=source.match(pattern)
    source=source.replace(pattern,`export const ${name}=${JSON.stringify(await writeTexture(name,base64))}`)
   }
   return {contents:source,loader:'js'}
  })
 }
}

await build({
 entryPoints:[path.join(root,'main.js')],
 bundle:true,
 minify:true,
 outfile:path.join(root,'scene.js'),
 nodePaths:['/home/jj/Desktop/Kormilo/node_modules'],
 plugins:[textureFiles],
 logLevel:'warning'
})
