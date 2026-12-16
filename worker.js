const ALLOWED_ORIGINS=new Set([
  "https://imanrevenge22-dot.github.io",
  "https://emixvi.ir",
  "https://www.emixvi.ir"
]);
function corsHeaders(origin) {
  const headers={"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"86400","Vary":"Origin"};
  if(ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"]=origin;
  return headers;
}
export default { async fetch(request, env) {
  const url=new URL(request.url);
  const origin=request.headers.get("Origin")||"";
  const cors=corsHeaders(origin);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  if(url.pathname!=="/api/ai") return new Response("Gaming AI Studio API",{headers:cors});
  if(!ALLOWED_ORIGINS.has(origin)) return Response.json({error:"Origin not allowed"},{status:403,headers:cors});
  if(request.method!=="POST") return Response.json({error:"Method not allowed"},{status:405,headers:cors});
  try {
    const body=await request.json();
    if(!body||typeof body!=="object"||Array.isArray(body)) return Response.json({error:"Invalid request body"},{status:400,headers:cors});
    if(body.mode==="health") return Response.json({ok:true,model:"gpt-4.1-mini"},{headers:cors});
    if(!env.OPENAI_API_KEY) return Response.json({error:"OPENAI_API_KEY secret is not configured"},{status:500,headers:cors});
    let content=[];
    if(body.mode==="generate") {
      const brief=[
        "برای سازنده محتوای فارسی گیمینگ، یک پکیج حرفه‌ای و قابل‌استفاده تولید کن.",
        "خروجی فقط JSON معتبر با کلیدهای hooks (آرایه 5تایی)، script، caption، hashtags، cover، edit باشد.",
        "سناریو طبیعی و مناسب گویندگی فارسی باشد؛ از ادعاهای ساختگی درباره بازی پرهیز کن.",
        JSON.stringify({game:body.game,platform:body.platform,format:body.format,tone:body.tone,topic:body.topic,duration:body.duration,goal:body.goal})
      ].join("\\n");
      content=[{type:"input_text",text:brief}];
    } else if(body.mode==="analyze_video") {
      if(!Array.isArray(body.frames)||body.frames.length<1||body.frames.length>5) return Response.json({error:"Please send 1 to 5 frames."},{status:400,headers:cors});
      const frames=body.frames.filter(frame=>typeof frame==="string"&&frame.startsWith("data:image/")&&frame.length<5_000_000);
      if(!frames.length||frames.length!==body.frames.length) return Response.json({error:"Invalid image frame."},{status:400,headers:cors});
      content=[{type:"input_text",text:"این فریم‌ها را از یک ویدیوی گیم‌پلی بررسی کن. به فارسی بنویس: خلاصه صحنه، اتفاق قابل‌توجه، بهترین لحظه برای شروع ریلز، پیشنهاد تدوین و زیرنویس، و یک سناریوی گویندگی کوتاه. اگر چیزی از تصویر مشخص نیست حدس نزن. بازی: "+(body.game||"نامشخص")+"؛ توضیح کاربر: "+(body.topic||"ندارد")}];
      for(const frame of frames) content.push({type:"input_image",image_url:frame});
    } else return Response.json({error:"Unknown mode"},{status:400,headers:cors});
    const response=await fetch("https://api.openai.com/v1/responses",{
      method:"POST",
      headers:{"Authorization":"Bearer "+env.OPENAI_API_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({model:"gpt-4.1-mini",input:[{role:"user",content}],...(body.mode==="generate"?{text:{format:{type:"json_object"}}}:{})})
    });
    const data=await response.json();
    if(!response.ok) return Response.json({error:data.error?.message||"OpenAI request failed"},{status:response.status,headers:cors});
    const result=(data.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\\n");
    if(!result) return Response.json({error:"The AI returned an empty response."},{status:502,headers:cors});
    return Response.json({result},{headers:cors});
  } catch(e) {
    return Response.json({error:e.message||"Server error"},{status:500,headers:cors});
  }
}};
