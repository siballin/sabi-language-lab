// Guided dialogues. Fields: partner line, meaning, prompt for the learner, model reply, meaning.
export const dialogue={
 es:[
  [['¿Adónde quiere viajar?','Where would you like to travel?','Say you want to go to Zaragoza.','Quiero ir a Zaragoza.','I want to go to Zaragoza.'],['El tren sale a las diez.','The train leaves at ten.','Ask which platform it leaves from.','¿De qué vía sale?','Which platform does it leave from?'],['Sale de la vía cuatro.','It leaves from platform four.','Ask if you have to change trains.','¿Tengo que cambiar de tren?','Do I have to change trains?']],
  [['¿Tiene su entrada?','Do you have your ticket?','Say yes, and show your ticket.','Sí, aquí tiene.','Yes, here you are.'],['¿En qué sector está?','Which section are you in?','Ask how to get to your seat.','¿Cómo llego a mi asiento?','How do I get to my seat?']],
  [['Buenas tardes, ¿qué desea?','Good afternoon, what would you like?','Order some croquettes.','Quisiera unas croquetas.','I’d like some croquettes.'],['¿Algo más para beber?','Anything else to drink?','Ask for water.','Agua, por favor.','Water, please.'],['¿Todo bien?','Everything all right?','Ask for the check.','La cuenta, por favor.','The check, please.']],
  [['¿Qué vas a hacer esta noche?','What are you doing tonight?','Invite your friend to go bowling.','¿Vamos a jugar a los bolos?','Shall we go bowling?'],['¡Claro! ¿A qué hora?','Of course! At what time?','Suggest eight o’clock.','A las ocho.','At eight o’clock.']],
  [['¿Qué lo que, hermano?','What’s up, bro?','Say you are doing well.','Todo bien, ¿y tú?','All good, and you?'],['¿Cuándo nos vemos?','When will we see each other?','Suggest tomorrow.','Nos vemos mañana.','See you tomorrow.']],
  [['Hola, ¿en qué te puedo ayudar?','Hi, how can I help you?','Ask how much the jersey costs.','¿Cuánto cuesta esta camiseta?','How much does this jersey cost?'],['Tenemos una talla grande.','We have a large size.','Ask if you can try it on.','¿Me la puedo probar?','Can I try it on?']]
 ],
 ja:[
  [['いらっしゃいませ。ご注文は？','Welcome. What would you like to order?','Order ramen politely.','ラーメンをお願いします。','Ramen, please.'],['お飲み物は？','What would you like to drink?','Ask for water.','水をお願いします。','Water, please.']],
  [['どんなアニメが好き？','What kind of anime do you like?','Say you like action anime.','アクションアニメが好きです。','I like action anime.'],['一緒に見ない？','Want to watch together?','Say that sounds good.','いいね！','Sounds good!']],
  [['負けたね！','You lost!','Ask what the penalty is.','罰ゲームは何？','What’s the penalty game?'],['歌ってください！','Please sing!','Ask for a moment.','ちょっと待って！','Wait a moment!']],
  [['どうしましたか？','What’s the matter?','Ask where the station is.','駅はどこですか？','Where is the station?'],['まっすぐ行ってください。','Please go straight.','Thank the person.','ありがとうございます。','Thank you very much.']]
 ],
 ko:[
  [['어서 오세요. 뭐 드릴까요?','Welcome. What can I get you?','Ask for two portions of pork belly.','삼겹살 이 인분 주세요.','Two portions of pork belly, please.'],['음료는요?','What about drinks?','Ask for water.','물 주세요.','Water, please.']],
  [['가위바위보! 졌네요!','Rock-paper-scissors! You lost!','Ask what the penalty is.','벌칙이 뭐예요?','What is the penalty?'],['춤을 춰야 해요.','You have to dance.','React as if surprised.','진짜요?','Really?']],
  [['안녕하세요. 이름이 뭐예요?','Hello. What is your name?','Introduce yourself as John.','저는 존이에요.','I’m John.'],['만나서 반가워요.','Nice to meet you.','Say nice to meet you too.','저도 반가워요.','Nice to meet you too.']],
  [['어디로 가세요?','Where are you going?','Ask to go to Seoul Station.','서울역으로 가 주세요.','Please take me to Seoul Station.'],['여기서 내려 드릴까요?','Shall I drop you off here?','Say yes, and thank the driver.','네, 감사합니다.','Yes, thank you.']]
 ],
 ceb:[
  [['Unsa imong paliton?','What are you buying?','Ask how much this is.','Tagpila ni?','How much is this?'],['Singkwenta pesos.','Fifty pesos.','Ask if it can be cheaper.','Pwede hangyo?','Can I bargain?']],
  [['Asa ka manaog?','Where are you getting off?','Say you are getting off at the market.','Sa merkado ko manaog.','I’ll get off at the market.'],['Duol na ta sa merkado.','We are near the market.','Tell the driver to stop here.','Lugar lang.','Stop here, please.']],
  [['Kumusta na ka?','How have you been?','Say you are doing well.','Maayo ra ko.','I’m doing fine.'],['Gutom na ka?','Are you hungry already?','Say yes, you are hungry.','Oo, gutom na ko.','Yes, I’m hungry.']],
  [['Unsa imong gusto?','What would you like?','Ask for lechon and hanging rice.','Lechon ug puso, palihog.','Lechon and hanging rice, please.'],['Lami ba?','Is it delicious?','Say it is very delicious.','Lami kaayo!','So delicious!']]
 ]
}
// Topic / phrase / reading / meaning. Extra vocabulary for clip lookup and collections.
export const vocabulary={
 es:[
 ['Travel','tren','trehn','Train'],['Travel','vía','BEE-ah','Track / platform'],['Travel','billete','bee-YEH-teh','Ticket (Spain)'],['Travel','boleto','boh-LEH-toh','Ticket (much of Latin America)'],['Travel','directo','dee-REHK-toh','Direct'],['Travel','salida','sah-LEE-dah','Exit / departure'],['Travel','estación','ehs-tah-SYOHN','Station'],['Travel','cambiar','kahm-BYAHR','To change'],['Travel','maleta','mah-LEH-tah','Suitcase'],['Travel','disculpe','dees-KOOL-peh','Excuse me (formal)'],
 ['Food','agua','AH-gwah','Water'],['Food','pan','pahn','Bread'],['Food','comida','koh-MEE-dah','Food'],['Food','pollo','POH-yoh','Chicken'],['Food','sin','seen','Without'],['Food','la carta','lah KAR-tah','Menu'],['Food','delicioso','deh-lee-SYOH-soh','Delicious'],
 ['Sports','partido','pahr-TEE-doh','Match / game'],['Sports','equipo','eh-KEE-poh','Team'],['Sports','gol','gohl','Goal'],['Sports','camiseta','kah-mee-SEH-tah','Shirt / jersey'],['Sports','entrada','ehn-TRAH-dah','Admission ticket / entrance'],['Sports','pista','PEES-tah','Lane / track'],['Sports','pleno','PLEH-noh','Strike (bowling, Spain)'],['Sports','tiro','TEE-roh','Shot / throw'],
 ['Everyday','gracias','GRAH-syahs','Thank you'],['Everyday','hola','OH-lah','Hello'],['Everyday','mañana','mah-NYAH-nah','Tomorrow / morning'],['Everyday','hoy','oy','Today'],['Everyday','amigo','ah-MEE-goh','Friend'],['Everyday','familia','fah-MEE-lyah','Family'],['Everyday','hermano','ehr-MAH-noh','Brother'],['Everyday','trabajo','trah-BAH-hoh','Work'],['Everyday','no entiendo','noh ehn-TYEHN-doh','I don’t understand'],['Music','canción','kahn-SYOHN','Song'],['Music','concierto','kohn-SYEHR-toh','Concert']
 ],
 ja:[
 ['Travel','駅','eki','Station'],['Travel','電車','densha','Train'],['Travel','切符','kippu','Ticket'],['Travel','右','migi','Right'],['Travel','左','hidari','Left'],['Travel','出口','deguchi','Exit'],['Food','水','mizu','Water'],['Food','ご飯','gohan','Rice / meal'],['Food','美味しい','oishii','Delicious'],['Food','ラーメン','rāmen','Ramen'],['Food','お茶','ocha','Tea'],['Food','いただきます','itadakimasu','Said before eating'],
 ['Everyday','ありがとう','arigatō','Thanks'],['Everyday','こんにちは','konnichiwa','Hello'],['Everyday','すみません','sumimasen','Excuse me / sorry'],['Everyday','大丈夫','daijōbu','Okay / all right'],['Everyday','今日','kyō','Today'],['Everyday','明日','ashita','Tomorrow'],['Everyday','友達','tomodachi','Friend'],['Everyday','家族','kazoku','Family'],['Everyday','仕事','shigoto','Work'],['Entertainment','アニメ','anime','Anime'],['Entertainment','映画','eiga','Movie'],['Entertainment','面白い','omoshiroi','Interesting / funny'],['Music','歌','uta','Song'],['Music','音楽','ongaku','Music']
 ],
 ko:[
 ['Travel','역','yeok','Station'],['Travel','기차','gicha','Train'],['Travel','택시','taeksi','Taxi'],['Travel','표','pyo','Ticket'],['Travel','출구','chulgu','Exit'],['Travel','어디','eodi','Where'],['Food','물','mul','Water'],['Food','밥','bap','Rice / meal'],['Food','삼겹살','samgyeopsal','Pork belly'],['Food','맛있어요','masisseoyo','It’s delicious (polite)'],['Food','배고파요','baegopayo','I’m hungry (polite)'],['Food','주세요','juseyo','Please give me'],
 ['Everyday','감사합니다','gamsahamnida','Thank you'],['Everyday','친구','chingu','Friend'],['Everyday','가족','gajok','Family'],['Everyday','오늘','oneul','Today'],['Everyday','내일','naeil','Tomorrow'],['Everyday','괜찮아요','gwaenchanayo','It’s okay'],['Everyday','미안해요','mianhaeyo','Sorry (polite)'],['Entertainment','춤','chum','Dance'],['Entertainment','예능','yeneung','Variety show'],['Entertainment','게임','geim','Game'],['Entertainment','재미있어요','jaemiisseoyo','It’s fun'],['Music','노래','norae','Song'],['Music','음악','eumak','Music'],['Music','공연','gongyeon','Performance']
 ],
 ceb:[
 ['Travel','jeepney','jeep-ney','Jeepney'],['Travel','merkado','mer-ka-do','Market'],['Travel','asa','a-sa','Where'],['Travel','diri','di-ri','Here'],['Travel','didto','did-to','There'],['Travel','plite','pli-te','Fare'],['Travel','pila','pi-la','How much / how many'],['Food','tubig','tu-big','Water'],['Food','kan-on','kan-on','Cooked rice'],['Food','kaon','ka-on','Eat'],['Food','lechon','le-chon','Roasted pig'],['Food','puso','pu-so','Hanging rice'],['Food','gutom','gu-tom','Hungry'],['Food','palihog','pa-li-hog','Please'],
 ['Everyday','salamat','sa-la-mat','Thank you'],['Everyday','kumusta','ku-mus-ta','How are you?'],['Everyday','maayo','ma-a-yo','Good / well'],['Everyday','karong adlawa','ka-rong ad-la-wa','Today'],['Everyday','ugma','ug-ma','Tomorrow'],['Everyday','amigo','a-mi-go','Friend'],['Everyday','pamilya','pa-mil-ya','Family'],['Everyday','trabaho','tra-ba-ho','Work'],['Everyday','oo','o-o','Yes'],['Everyday','dili','di-li','No / not'],['Music','kanta','kan-ta','Song / sing'],['Music','sayaw','sa-yaw','Dance']
 ]
}
