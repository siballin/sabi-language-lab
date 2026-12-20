export function selectVoice(list,code){
 const key=code.toLowerCase().split('-')[0]
 return list.find(v=>v.lang.toLowerCase().replace('_','-')===code.toLowerCase())||list.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===key)
}
