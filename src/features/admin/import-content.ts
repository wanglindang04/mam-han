/** CSV template: kind,slug,title,summary,body (body is a quoted JSON object). */
export function parseContentCsv(input:string){
 const rows:string[][]=[];let row:string[]=[],cell='',quoted=false;
 const text=input.replace(/^\ufeff/,'');
 for(let i=0;i<text.length;i++){
  const char=text[i];
  if(char==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
  else if(char===','&&!quoted){row.push(cell);cell='';}
  else if((char==='\n'||char==='\r')&&!quoted){if(char==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(value=>value.trim()))rows.push(row);row=[];cell='';}
  else cell+=char;
 }
 if(quoted)throw new Error('CSV chưa đóng dấu ngoặc kép.');
 row.push(cell);if(row.some(value=>value.trim()))rows.push(row);
 const header=rows.shift()?.map(value=>value.trim());
 if(!header||['kind','slug','title','body'].some(key=>!header.includes(key))||new Set(header).size!==header.length||header.some(key=>!['kind','slug','title','summary','body'].includes(key)))throw new Error('CSV cần các cột kind, slug, title, summary, body.');
 return rows.map((row,index)=>{if(row.length!==header.length)throw new Error(`CSV dòng ${index+2} sai số cột.`);const value=Object.fromEntries(header.map((key,i)=>[key,row[i]]));return{...value,body:JSON.parse(value.body)};});
}
