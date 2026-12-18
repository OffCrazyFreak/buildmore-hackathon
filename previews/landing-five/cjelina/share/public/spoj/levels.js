// Decode the overview first. Transfer pixels, so no frame has to decode a WebP while zooming.
self.onmessage=async({data:files})=>{
 for(const [index,url] of files.entries()){
  try{
   const response=await fetch(url)
   if(!response.ok)throw Error(response.status)
   const size=index===files.length-1?3072:2304
   const image=await createImageBitmap(await response.blob(),{resizeWidth:size,resizeHeight:size,resizeQuality:'medium'})
   self.postMessage({image,index},[image])
  }catch{self.postMessage({index})}
 }
 self.close()
}
