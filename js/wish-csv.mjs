// Convert a user-selected CSV to the same validated UIGF input as JSON backups.
// No filesystem discovery, network, clipboard, game integrations, or formula evaluation.
export const wishCsvHeader = 'uid,id,gacha_type,time,item_id,name,rank_type';
const required = ['uid','id','gacha_type','time'];
const labels = new Map([
  ['beginner','100'], ['standard','200'], ['character event','301'],
  ['character event 1','301'], ['character event 2','400'],
  ['weapon event','302'], ['chronicled','500'],
]);
const uidPattern = /^[1-9]\d{8,9}$/;
const wishId = /^[1-9]\d{0,19}$/;
const bannerTypes = new Set(['100','200','301','302','400','500']);

function* rows(text, separator) {
  let row=[], field='', quote=false, ended=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(quote){
      if(ch==='"'&&text[i+1]==='"'){field+='"'; i++;}
      else if(ch==='"'){quote=false;ended=true;}
      else field+=ch;
      continue;
    }
    const newline=ch==='\n'||ch==='\r';
    if(ch===separator||newline){
      row.push(field.trim()); field=''; ended=false;
      if(row.length>80)throw new Error('CSV file has too many columns.');
      if(newline){
        if(ch==='\r'&&text[i+1]==='\n')i++;
        if(row.some(Boolean))yield row;
        row=[];
      }
    }else if(ch==='"'&&!ended&&!field.trim()){
      field='';quote=true;
    }else if(ended){
      if(ch!==' '&&ch!=='\t')throw new Error('The CSV file contains an invalid quoted field.');
    }else{
      if(ch==='"')throw new Error('The CSV file contains an invalid quote.');
      field+=ch;
    }
    if(field.length>4096)throw new Error('The CSV file contains an oversized field.');
  }
  if(quote)throw new Error('The CSV file contains a quoted field that never closes.');
  row.push(field.trim());
  if(row.some(Boolean))yield row;
}

export function parseWishCsv(text) {
  const clean=String(text).replace(/^\uFEFF/,'').trimStart();
  const line=clean.split(/\r?\n|\r/,1)[0]??'';
  const sep=line.includes(',')?',':line.includes(';')?';':line.includes('\t')?'\t':',';
  const iterator=rows(clean,sep);
  const headers=(iterator.next().value??[]).map(name=>name.toLowerCase());
  if(new Set(headers).size!==headers.length||required.some(key=>!headers.includes(key))||
      !['item_id','name'].some(key=>headers.includes(key))) {
    throw new Error('The CSV needs UID, original wish ID, banner type, time, and item ID or name. Check the CSV template.');
  }
  const pos=Object.fromEntries(headers.map((key,i)=>[key,i]));
  const accounts=new Map();
  let n=1;
  for(const row of iterator){
    n++;
    const get=key=>Object.hasOwn(pos,key)?row[pos[key]]||'':'';
    if(row.length!==headers.length)throw new Error('CSV record '+n+' has the wrong number of columns.');
    const uid=get('uid'), id=get('id');
    if(!uidPattern.test(uid)||!wishId.test(id))throw new Error('CSV record '+n+' needs a valid UID and an unrounded original wish ID.');
    const rawBanner=get('gacha_type').toLowerCase(), banner=labels.get(rawBanner)??rawBanner;
    if(!bannerTypes.has(banner))throw new Error('CSV record '+n+' has an unsupported banner type.');
    const item_id=get('item_id'), name=get('name');
    if(!item_id&&!name)throw new Error('CSV record '+n+' needs an item ID or name.');
    const list=accounts.get(uid)??[];
    list.push({uid,id,gacha_type:banner,time:get('time'),item_id,name,rank_type:get('rank_type')});
    accounts.set(uid,list);
    if(list.length>60_000||accounts.size>100)throw new Error('CSV limit: 60,000 wishes per UID and up to 100 UIDs.');
  }
  if(!accounts.size)throw new Error('The CSV contains no wishes.');
  return {info:{version:'v4.2'},hk4e:[...accounts].map(([uid,list])=>({uid,list}))};
}
