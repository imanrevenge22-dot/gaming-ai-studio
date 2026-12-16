import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const headers={"Access-Control-Allow-Origin":Deno.env.get("SITE_ORIGIN")??"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, OPTIONS","Content-Type":"application/json"};
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers});
 try{
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const {data,error}=await db.from("vehicle_submissions").select("id,username,title,description,image_path,created_at").eq("status","approved").order("created_at",{ascending:false}).limit(100);
  if(error)throw error;
  const rows=await Promise.all((data??[]).map(async item=>{
   const {data:img}=await db.storage.from("vehicle-submissions").createSignedUrl(item.image_path,1800);
   return {...item,image_url:img?.signedUrl??null};
  }));
  return new Response(JSON.stringify({items:rows}),{headers});
 }catch{return new Response(JSON.stringify({error:"گالری در دسترس نیست."}),{status:500,headers});}
});
