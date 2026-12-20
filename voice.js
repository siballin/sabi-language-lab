export function selectVoice(list,code){
 const key=code.toLowerCase().split('-')[0]
 return list.find(v=>v.lang.toLowerCase().replace('_','-')===code.toLowerCase())||list.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===key)
}
// Compare what the browser transcribed with the target. This is a text comparison,
// not a measurement of accent or phoneme quality.
export function compareTranscript(target,heard,locale){
 const split=text=>Array.from(new Intl.Segmenter(locale,{granularity:'word'}).segment(text))
  .filter(x=>x.isWordLike).map(x=>x.segment)
 const normalize=s=>s.normalize('NFKC').toLowerCase()
 const expected=split(target),actual=split(heard)
 const table=Array.from({length:expected.length+1},()=>new Uint16Array(actual.length+1))
 for(let i=1;i<=expected.length;i++){
  for(let j=1;j<=actual.length;j++){
   table[i][j]=normalize(expected[i-1])===normalize(actual[j-1])
    ?table[i-1][j-1]+1:Math.max(table[i-1][j],table[i][j-1])
  }
 }
 let i=expected.length,j=actual.length
 const missing=[],extra=[]
 while(i||j){
  if(i&&j&&normalize(expected[i-1])===normalize(actual[j-1])){i--;j--;continue}
  if(i&&(!j||table[i-1][j]>=table[i][j-1]))missing.unshift(expected[--i])
  else extra.unshift(actual[--j])
 }
 return {missing,extra,total:expected.length,matched:expected.length-missing.length}
}
